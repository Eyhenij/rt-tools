# The start rules and the rules of the step

**Status:** in force · **Revision:** 2026-12-10 · **Scenario prefix:** `SC-AK`
**Depends on:** `rule-gate` (the record of loaded rules and the re-arming), `rule-gate-delivery` (the
delivery of an area and the reasons of a refusal), `start-output` (the order line that names the
same rules), `decision-table` (the refusal text), `turn-guards/flow-script/language` (the field
`rules` of a step)
**Laws:** `work-conduct`, `verifiability`
**Procedures:** none

A subdomain next to `rule-gate`. It says one thing: on a task branch the start rules and the rules of
the step come by themselves after a call, and an edit does not go on without the start rules.

## Why

The rules `task-flow` and, in this tree, `task-delivery-loop` say they are loaded as the first action
of work. No check held this. The default gate map demanded `task-flow` on an edit of a task folder;
this tree's map added `task-delivery-loop` there, on an epic plan, and on the commands of a branch, a
task, a push and a PR. A read, a question to the owner, a role and a call of the flow script passed
with no rule.

The local session journals of the week before 2026-12-05, 181 sessions: `task-flow` was loaded within
the first three tool calls in 2 sessions and never loaded in 96; the median first load was the 32nd
call. Two intake records of 2026-12-05 describe the cost. In the first, a session started from a
handover worked without the rules. In the second, a session lost the order of the work and asked the
owner what to do next.

The refusal of every first call closed that gap at a price: each launch and each compaction began with
a refused call, a load by hand and the same call again. The rules of a step were still loaded only when
the session remembered them.

## Terminology

- **The start rules** — the rules the start requirement demands. The package names one, the rule of
  work conduct, `task-flow` under the name the tree gives it in `RT_TASK_FLOW_RULE`. A tree adds its
  own in `RT_START_RULES`, as this tree adds `task-delivery-loop`.
- **The rules of the step** — the pattern of the measured step and the names of its field `rules` in
  the description of the task flow.
- **The step delivery** — the answer to a call that went through, which carries the texts of rules.
- **The start requirement** — the refusal of an edit, or of a call that needs a rule of its area, on a
  task branch while a start rule is missing from the record of loaded rules.
- **A task branch** — any branch of the tree other than its main branch.
- **The take-down tools** — the tools that take down the session's own background.

### What it is called in the interface

Not applicable: the session sees the refusal as text in its own turn.

## Rules

### What comes by itself

- **A call that went through on a task branch brings the start rules the record lacks, then the rules
  of the step.** The texts come whole, in the answer to the call, and count as loaded. A refused call
  brings nothing.
- **The rules come after the call, not before it.** A refusal of a neighbouring hook drops every text
  given before the call, while the record would already say the rule is loaded.
- **One answer stays within the limit of the host, and what does not fit comes with the next call.**
  The limit is `RT_GATE_CONTEXT_LIMIT` less 400 characters, the part of a reminder of another hook.
- **A rule longer than the limit is named by its path, once, and is not recorded as loaded.**
- **A change of the step brings only the rules the record lacks.**
- **After an edit nothing comes.** The report of the linter shares the limit, and a cut text would
  count as read. An edit by a shell command is seen by its words: `git mv`, `sed -i`, `tee`, `cat >`.
  The rules come with the next call.
- **Of two calls of one message that end side by side only one brings the rules.**
- **The step is measured in the background, and no call waits for it.** The measurement asks the
  hosting and takes seconds. Until it answers, and when a silent hosting
  leaves the step in doubt, only the start rules come.
- **The step is measured anew when the head or the task folder moved, after a command that talks to
  the server, and every five minutes.** The commands are `gh`, `git push` and `git fetch`. A merge
  changes the step with no trace in the copy.
- **With no engine, a broken one or an answer for another branch only the start rules come.**
- **Each rule that came writes `step-deliver` with the rule, the step and the characters.**

### What is refused

- **On a task branch the gate refuses an edit, and a call that needs a rule of its area, while a start
  rule is missing from the record.** A read, a search, a question to the owner, a role, a call of the
  flow script and a command without an area pass: the rules come with them.
- **The gate is declared on every tool, and a call outside the kinds of an area ends before the maps.**
  The maps and the profile weigh about 100 KB together.
- **The refusal names the missing start rules and says they come by themselves with any other call.**
  It also names the load by the rules tool, for a tree that does not lay out the step delivery.
- **With one start rule loaded the refusal names only the other.**
- **The start refusal comes before the delivery of an area.** An edit refused for the start rules gets
  its area rules delivered when it is repeated.
- **A start refusal is written as `gate-deny` with the reason `start`.** Counted as `none`, it would
  read as a refusal of an area nobody can name.

### What passes

- **A load of a start rule passes: by the rules tool, or a whole read of its `SKILL.md` by the read tool.**
  A whole read is recorded as a load, as `rule-gate-delivery` says; a read of a part passes and is not.
- **The take-down tools pass: `TaskStop`, `KillShell`, `KillBash`, `CronDelete`, `CronList`,
  `ToolSearch` and `TaskOutput`.** Under a stop of the owner the session must be able to take its
  background down.
- **A write of the progress of the current branch passes.** A record of state is never refused; the
  plan of the same folder is.
- **The take-down list is one shared function, read by the hook of the stop of the owner.** The start
  requirement needs no list: none of these tools has an area.
- **A call that carries `agent_id` is not judged.** A role takes its task from the main session and
  does not run the task.
- **A call with no session id is not judged.** There is no record to read, and a refusal there could
  never be lifted. An edit with no session id is still refused by the gate.
- **A start rule the tree does not lay out is not demanded.**
- **A tree that lays out no start rule, or does not lay out the gate, gets no start requirement.** The
  order line and the line of its `CLAUDE.md` still stand where they are laid out.

### The record

- **A missing record means no rule is loaded.**
- **Where the record cannot be written the start requirement lets the call pass and leaves a mark the
  next start names.** The mark belongs to the copy, and the next start output of that copy gets one
  line about it. A load that is never recorded would be refused forever, and a silent pass hides that the
  requirement is off.
- **Whether the record can be written is checked on every call.** A space freed in the middle of a
  session brings the requirement back at the next call.
- **After compaction or clearing the rules come again with the first call.** The re-arming removes the
  record, and the text of the rules left the context with it. A launch with a new session id starts
  with no record, and a resume with the same id keeps it.
- **The re-arming line names the start rules first.** It says they and the rules of the step come by
  themselves, and that none of them is loaded by hand.
- **The guard of a session started from a handover reads the record of the gate alone.** The
  transcript keeps a load from before a compaction, so the guard let an edit pass after the text of
  the rule left the window. It demands every start rule the tree lays out.

### The names and the branch

- **The package names the rule of work conduct as the start rule, `RT_TASK_FLOW_RULE` with the default
  `task-flow`, and a tree adds its own in `RT_START_RULES`.** Rule names split by spaces or commas. A
  rule name of the tree in the code of the package would break the boundary of the package.
- **`RT_START_RULES` and `RT_TASK_FLOW_RULE` are read from the environment alone, declared in the `env`
  section of `.claude/settings.json`.** The gate, the hook of the order line and the hook before
  compaction read them without loading the gate maps or the tree profile.
- **A value in `.claude/settings.local.json` overrides the shared one on that machine and takes effect
  from the next call.** The host reads the `env` of the settings again without a restart of the
  session; a probe on host 2.1.325 saw a changed local value at the very next call.
- **The main branch is found by one function: `RT_MAIN_BRANCH` of the environment, then the line of
  the profile of the copy read as text, then the pointer of the remote repository, then `origin/main`,
  `origin/master`, and `main` last.** The profile is read, never run. Two guards that call different
  branches main judge one session two ways, so the guard of the main branch asks the same function.
- **Off a task branch the start requirement refuses nothing.** On the main branch the session answers
  a question, reports the status, sorts the intake or drafts a grill. None of these is work on a task
  yet, and the grill and a draft folder already demand `task-flow` by their area.
- **The branch judged is that of the copy the call runs in.** That is the copy of `cwd` of the input,
  and with no `cwd` the copy of `CLAUDE_PROJECT_DIR`.
- **Where the gate cannot read the branch the start requirement refuses nothing.** This covers a call
  outside a repository and a detached head.

## What is out of scope

- The areas, the layers and the delivery of an area: the subdomains `rule-gate` and
  `rule-gate-delivery`.
- The start output and the order line: the subdomain `start-output`.
- An edit of the rule `task-flow-owner`: the owner took it out of this work.
- A tree whose record of the dispatcher on the tool call event was narrowed by a `matcher` by hand.
  The layout writes that record without one, and such a tree gets the start requirement only on the
  tools it kept.

## Contract

The surface is two events of the agent: before a tool call it answers with a pass or a refusal, after
it — with the texts of the rules.

| What happened                                                  | How it ends      | What the session gets                               |
| -------------------------------------------------------------- | ---------------- | --------------------------------------------------- |
| a call that went through on a task branch, a rule missing      | the call is done | the texts of the rules, within the limit            |
| an edit or a call with an area there, a start rule missing     | the call refused | the missing rules and how they come                 |
| a load, a read of a start rule, a take-down, a progress write  | a pass           | nothing from the start requirement                  |
| main branch, a role, no session id, an unreadable branch       | a pass           | nothing from the start requirement                  |
| a record that cannot be written                                | a pass           | a fault line in the next start output               |

### Refusal codes

Not applicable: the gate refuses a call before it is carried out, and such a refusal has no command
exit code.

## Data

No data of its own. The start requirement reads the record of loaded rules the gate keeps per session
id, and leaves the mark of an unwritten record in the directory of temporary files. The step delivery
keeps there, per session, the measured step with its rules and the moment it was asked.

## Screens and states

Not applicable: there are no screens.

## Cross-cutting requirements

### Locales

Not applicable: the refusal is single-language, in English, like the rest of the gate.

### SEO

Not applicable.

### Mobile layout

Not applicable.

### Several objects

Every working copy has its own branch, and the branch judged is that of the copy the call runs in.
The record is per session id and is shared by no two sessions.

## Decisions

- **The rules come by themselves.** The word of the owner of 2026-12-09, «должны загружаться автоматом»,
  cancels the choice of December, where the gate refused any first call and named the rules to load.
- **The texts come after the call.** Rejected: the answer of the gate before it. A refusal of a
  neighbouring hook drops that answer whole, and the record keeps the load.
- **The rules of a step are named by the description of the task flow.** Rejected: a second map in the
  hook. The engine measures the step, and a map apart from it would drift.
- **The measurement never holds a call.** It took from 2 to 19 seconds live. A doubt about the step
  costs a rule that comes one call later; a wait would cost every call.
- **The take-down list, the environment as the source of the start rule names and the fault line of
  the record.** These were assumed in the grill after the third review.
- **The profile stays the second source of the main branch.** Rejected: the environment alone. A tree
  that names its main branch only in the profile would lose it, and the guard of the main branch read
  the profile before this work.
- **A local setting takes effect from the next call, not the next session.** The agreement assumed a
  restart; the probe of the plan showed the host reads the `env` of the settings at every call.
- **The law is not edited.** `work-conduct` already requires the order of the work to arrive with the
  work. The miss is in the execution.

## Open questions

None.

## History of changes

- 2026-12-10 — the start rules and the rules of the step come by themselves, and the refusal is left
  for an edit and a call with an area: scenarios SC-AK-2579…SC-AK-2586 (RT-4116).
- 2026-12-06 — merged from the agreement `start-context-rules-load` of RT-3965, scenario numbers
  unchanged; a local setting takes effect from the next call, and the profile stays the second source
  of the main branch.
- 2026-12-05 — the agreement was written from the grill of the owner and revised after three reviews
  by the role `spec-critic`.
