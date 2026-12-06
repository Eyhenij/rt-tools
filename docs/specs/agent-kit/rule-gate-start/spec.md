# The rules gate demands the start rules

**Status:** in force · **Revision:** 2026-12-06 · **Scenario prefix:** `SC-AK`
**Depends on:** `rule-gate` (the record of loaded rules and the re-arming), `rule-gate-delivery` (the
delivery of an area and the reasons of a refusal), `start-output` (the order line that names the
same rules), `decision-table` (the refusal text)
**Laws:** `work-conduct`, `verifiability`
**Procedures:** none

A subdomain next to `rule-gate`. It says one thing: on a task branch no call goes on until the start
rules are loaded, and which calls pass without them.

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

## Terminology

- **The start rules** — the rules the start requirement demands. The package names one, the rule of
  work conduct, `task-flow` under the name the tree gives it in `RT_TASK_FLOW_RULE`. A tree adds its
  own in `RT_START_RULES`, as this tree adds `task-delivery-loop`.
- **The start requirement** — the refusal of a tool call on a task branch while a start rule is
  missing from the record of loaded rules.
- **A task branch** — any branch of the tree other than its main branch.
- **The take-down tools** — the tools that take down the session's own background.

### What it is called in the interface

Not applicable: the session sees the refusal as text in its own turn.

## Rules

### What is refused

- **On a task branch the gate refuses any tool call while a start rule is missing from the record.**
  That covers a read, a search, a question to the owner, a role, a call of the flow script, an edit
  and a command. A requirement on edits alone lets the session read, ask and plan for thirty calls
  before it loads the order of the work.
- **The gate is declared on every tool, and a call outside the kinds of an area ends after the start
  check, before the maps.** The narrow declaration before this let a read pass the gate unseen, and
  the maps and the profile weigh about 100 KB together.
- **The refusal names the missing start rules and says to load them by the rules tool in one message,
  then repeat the call.** Every other call in the same message is refused too. The host shows the
  reason of a refusal to the session on any tool.
- **With one start rule loaded the refusal names only the other.**
- **The start refusal comes before the delivery of an area.** An edit refused for the start rules gets
  its area rules delivered when it is repeated.
- **A start refusal is written as `gate-deny` with the reason `start`.** Counted as `none`, it would
  read as a refusal of an area nobody can name.

### What passes

- **A load of a start rule passes: by the rules tool, or a whole read of its `SKILL.md` by the read tool.**
  The read is recorded as a load, as `rule-gate-delivery` says.
- **The take-down tools pass: `TaskStop`, `KillShell`, `KillBash`, `CronDelete`, `CronList`,
  `ToolSearch` and `TaskOutput`.** Under a stop of the owner the session must be able to take its
  background down.
- **A write of the progress of the current branch passes.** A record of state is never refused; the
  plan of the same folder is.
- **The take-down list is one shared function, read by the start requirement and by the hook of the
  stop of the owner.** Two lists diverge at the first tool added to one of them.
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
- **After compaction or clearing the start requirement refuses the first call again.** The re-arming
  removes the record, and the text of the rules left the context with it. A launch with a new session
  id starts with no record, and a resume with the same id keeps it.
- **The re-arming line names the start rules first.** It opens with «First: load» and the rules, by
  the tool Skill.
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

The surface is the tool call event of the agent. It answers with a pass or a refusal.

| What happened                                                  | How it ends      | What the session gets                               |
| -------------------------------------------------------------- | ---------------- | --------------------------------------------------- |
| a tool on a task branch, a start rule missing                  | the call refused | the missing rules, to load alone in one message     |
| a load, a read of a start rule, a take-down, a progress write  | a pass           | nothing from the start requirement                  |
| main branch, a role, no session id, an unreadable branch       | a pass           | nothing from the start requirement                  |
| a record that cannot be written                                | a pass           | a fault line in the next start output               |

### Refusal codes

Not applicable: the gate refuses a call before it is carried out, and such a refusal has no command
exit code.

## Data

No data of its own. The start requirement reads the record of loaded rules the gate keeps per session
id, and leaves the mark of an unwritten record in the directory of temporary files.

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

- **Any first call on a task branch is judged.** The owner chose "На любом первом вызове". Rejected:
  questions, roles and the flow script alone.
- **The gate refuses and names the rules.** The owner chose the direction with the line in
  `CLAUDE.md`, and that answer cancels the earlier delivery into the first call. Rejected: the
  delivery. It added a second way for a rule to count as loaded, and the session never made the load
  the rules ask for.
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

- 2026-12-06 — merged from the agreement `start-context-rules-load` of RT-3965, scenario numbers
  unchanged; a local setting takes effect from the next call, and the profile stays the second source
  of the main branch.
- 2026-12-05 — the agreement was written from the grill of the owner and revised after three reviews
  by the role `spec-critic`.
