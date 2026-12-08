# The guards of the end of a turn

**Status:** in force · **Revision:** 2026-11-24 · **Scenario prefix:** `SC-AK`
**Depends on:** none
**Laws:** `verifiability`, `work-conduct`
**Procedures:** none

## Why

Part of the rules layer stands not at an edit of a file but at the end of a turn: there is caught
what is not visible in the tree at all — a turn that ended with a report, a question to the owner
without the rules read, an admitted miss without a record about an incident, a filled window of the
session. The subdomain names what must be true at that and where the knowledge of a guard about a
turn ends.

The guards judging an edit of a file are a neighbouring subdomain: the subject there is different,
and they grow apart.

## Terminology

- **A turn** — everything written after the last real remark of the owner. The answer of a tool
  arrives under the same role and does not count as a remark; a squeeze summary does not either.
- **A squeeze summary** — a retelling of the past turns the tool puts into the record before the
  window closes. It arrives under the role of the owner and is not the answer of a tool.
- **An exit of a turn** — what a turn lawfully ends with: a question without an answer in the rules,
  a refusal of a guard, a filled window, work handed in with the next one begun.
- **A state of the work** — the unit the work is led by; it is declared by a line in the progress of
  the work.
- **The handover of a session** — a draft written by a hook before the squeeze: the working tree, the
  branch, what was done, the next step and the traits of the session. It is a neighbouring subdomain
  itself; here only one thing matters — a handover that is written ends a turn.

### What it is called in the interface

The guards have no interface: only the executor sees them — as the text of a refusal in their own
turn.

## Rules

The questions to the owner are judged by the agent hook of the question tool, and what was said in a
turn by the agent hook of the Stop event; both are rules at the end of this section. The guard of the
exits asks the engine of the task flow for a verdict: `docs/specs/agent-kit/turn-guards/flow-script/exit/`.

- **A squeeze summary is never a real remark of the owner.** It retells turns that have already
  ended: a request carried out yesterday reads in it as said now, and a turn refused by it pays for
  work nobody asked for. By its words it is indistinguishable from the speech of the owner and is
  richer than it — it retells the whole session at once — so it is recognised by a sign of the record,
  not by the text.
- **The tool that closes the conversation is refused always.** The session is ended by the owner and
  by nobody else; the guard has no lawful form of bypass and refuses even without a JSON parser.
- **While the owner's stop stands, a turn no word of the owner opened does no work.** A notice of a
  task, a line of `Monitor` or a message of another session opens a turn the host starts by itself;
  in it every call is refused except the take-down of own background — `TaskStop`, `KillShell`,
  `KillBash`, `CronDelete`, `CronList`, `ToolSearch`, `TaskOutput`, read from the one list the start
  requirement reads too (`rule-gate-start`). A turn the owner opened by a bare
  stop — Esc, «стоп», `/stop`, «стоп, ничего не делай», any word that set the stop with no question and
  no word of `words.stay` — is the same; one opened by any other word of theirs carries it out, a
  question and «Стоп. Пиши инцидент» too. A word queued before the stop and delivered
  after it opens no turn for calls. A word the owner typed counts from the moment it was queued: behind
  a row of notices it waits a minute and more. The turn is judged by the prompt the host hands the
  entry of the turn: the entry of the prompt lands in the record after it. The host is not asked to
  keep such a turn from starting: it shows the owner a line for every turn it keeps, so the entry of
  the turn names `TaskStop <id>` of own background instead, once per task and stop. A turn a notice
  opened ends with no words.
- **A `Monitor` that prints a line on every step of a live own background task is refused.** The end of
  that task comes as a notice by itself, and every line of the monitor wakes the turn — after the
  owner's stop too: on 24 November 2026 such lines woke 14 turns. A line on every step is read from the
  command: `tail` with a follow flag with no one-line stop after it in its pipeline, also behind
  `timeout`, `stdbuf`, `sh -c` or `<(…)`, or a print in a loop body whose round does not leave the loop
  by an unconditional `break`, `exit` or `return` or one chained to it by `&&`; `2>` leaves the print
  in the stream, `>`, `1>` and `&>` take it out. The condition of `until` prints once. The
  task is followed when the command names its output file or a file its command writes by `>`, `>>`,
  `2>` or `tee`, after the assignments of both commands, `TMPDIR`, `$PWD` and `$(basename "$PWD")` are
  put in. Both paths are compared whole, in one form: a relative one from the working directory or a
  leading `cd`, without `/private` and `/./`. A word after `>` that is no path, a heredoc body and
  text in single quotes are not targets. A Bash call in the background with no answer yet counts; an
  agent does not. A wait that prints one line, a poll of a PR and a timer pass. A path built
  by any other substitution, or relative after a `cd` that is not the first command, is not seen, and
  such a monitor passes; so does a monitor of a subagent, whose record has no answer of the host for
  its background, and a `for ((…))` loop.
- **A second launch of a role on the same branch is refused while the host can continue the first.**
  The refusal names the instance, and the next review goes to it by `SendMessage` with only what
  changed. A fresh instance reads everything anew: on 3 December 2026 one plan of RT-3887 cost 176
  launches of roles, 168 of them repeats on the same branch. A role is held when it has a file in the
  agents directory of the tree; a built-in type of the host has none. The task of a launch is the
  branch the host wrote into its line of the record, cut to the task key where it carries one; the
  task of the call is the branch of its working directory. The description is not judged: the
  executor's word is no boundary. A finished instance holds the role too — the host writes
  `canContinueAgent: true` into its launch result; one it says it cannot continue, or one a
  `SendMessage` to came back as an error last, holds nothing. A call made inside a role, a detached
  head, a session with no record and a host with no `jq` are not judged. Two calls of the same role in
  one message of the model are not seen: the host writes the line of a call into the record after its
  hooks have run — checked on 3 December 2026 by two such calls in a live session, and both passed.
- **A role switched off by the tree does not hold the guard at it.** The tree names the switched-off
  roles by a list in its setting, and the guard at such a role exits silently. What is switched off is
  the mandatory call, not the role itself: its file stays laid out, and it can be called at any
  minute.
- **A setting that cannot be read does not switch a role off.** There is no JSON parser, there is no
  setting itself, the setting is not parsed — the guard works as before. A broken reading would put
  the rules layer out silently, and there would be nothing to notice it by.
- **The fill of the window is counted after the last squeeze.** A usage line written before the
  squeeze measures a context that no longer exists, and a session judged by it is refused its first
  calls after the squeeze.
- **The stop mark of the window lives until the next measure under the threshold or until a squeeze.**
  A mark left after the squeeze releases turns of a session whose window is free again.
- **A guard at the end of a turn reads the whole turn, not a tail of the record.** A finding written
  early in a long turn is lost by a tail of a fixed length.
- **The question judge looks for an earlier answer of the owner within the current task.** An answer
  given to the menu of another task decides nothing about a new question.
- **The question judge orders the plan write and the calls of the roles by the line numbers of the
  record.** The boundary is the last call that wrote the plan of the branch: Write, Edit or a shell
  command. A call of a role counts when its line stands below and it names this plan, its task or its
  branch. With no write of the plan in the record, a call that names them counts. Clock times are never
  compared: the record mixes local and UTC stamps.
- **The question judge reads `RT-N` as the key and number of the task branch of any tree.** On the branch
  `VM-4171-x` the menu option is «отложить VM-4171» and the approval «Одобряю план VM-4171»; another key there
  is held.
- **The question judge runs on the model its header names, and an order a guard refused for want of
  the owner's word is no answer to the question that asks for that word.** The host runs an agent
  hook without `model` on the model of its background work: on it the judge held a lawful window
  about mockups 3 times of 8. A line of the progress that retells such an order does not answer
  either, and neither is a window choice about something else, such as which frames to draw. An
  answer to an earlier question for that same word and the owner's «no» to the action stay answers:
  the window asked again after them is held, or the loop window, answer, refusal, window comes back.
  Only a later typed order of that action or of a new edit of it, refused by the guard, opens a new
  decision; «продолжай» orders nothing new. A refusal
  that asks for marks, roles, a plan or a test is no such refusal: a question to skip that proof
  stays held.
- **The guard of the window reminds before it refuses.** Between the thresholds lies exactly what the
  session is closed by: writing the progress of the work to the end, writing the handover, committing
  what was checked.
- **The reminder repeats by steps, not at every action.** Otherwise it takes the very place it saves.
- **After the threshold of the stop the record of the progress of the work, the handover and the
  commands of the delivery pass.** Refusing them would mean taking away from the session the only way
  to close.
- **The size of the window is taken from the setting of the tree, not from the record of the
  session.** In the record the model is named without a mark about a widened window: a session on a
  wide window is indistinguishable from a session on a narrow one.
- **The threshold of the squeeze is set by the tree by the same numbers as the thresholds of the
  guard.** Where the handover is written by a hook before the squeeze, the threshold of the squeeze is
  the threshold of closing the session. Left to the tool, it comes almost at the limit of the window,
  and a session stopped by the guard earlier does not live to the handover.
- **The pair of the guard is checked against the pair of the squeeze, and what diverged is named by
  the numbers of both sides.** Separately both look configured, and the divergence is visible only to
  whoever puts them side by side.
- **A tree that declared no threshold of the squeeze gets no refusal.** Leaving the threshold to the
  tool is a lawful choice; then it is said once, not by two lines about the difference.
- **After the threshold of the squeeze the guard stays an insurance.** Where the squeeze is declared
  below the threshold of the stop, the first threshold calls to go on working, not to choose a point
  of stopping: the session will pass the threshold itself. The refusal is not lifted at that — the
  client may not come at all, and a session without the guard will live to the limit of the window and
  drop the work. Having fired, the refusal names the squeeze that did not fire by a number.
- **The guard of the window lets the work through at its own breakage.** There is no size of the
  window, there is no record of the session — the work goes on. A missing command is refused by the
  dispatcher before the guard is called.
- **One file of a guard has the right to declare several events.** The reminder and the refusal are
  different events of the agent, and the guard is one: taking them apart into two files would mean
  keeping two parses of one record.
- **What counts as work is an edit of a file and a command of the work the description names.**
  Reading, searching and conversation do not count as it: they are what fills a turn that has
  stalled. The commands of the work are the list `words.write` of the description of the task flow,
  and a tree adds its own through the override, not through an edit of the engine.
- **A turn in which the executor admitted a miss does not close until there is a record about the
  incident.** The agent hook on the Stop event reads the admission in the reply and looks for the
  record in the directory of incident analyses the tree names. A record written in the turn is sent in
  the same turn by the text of the role that writes it, and a call whose output refused it does not
  count. A send the agent cannot carry through is named to the owner with its reason: a permission prompt,
  a silent or absent intake, the owner's word. Before the boundary of an autonomous session that named no
  send, the record is named in the morning list instead.
- **A turn in which the owner said to create or send a proposal does not close until there was a
  sending.** What is written and not sent lies in the tree indistinguishably from what is sent, and it
  has no record of its own in the rules layer. Showing what would go away does not count as a sending.
- **The guard declares the locale of its run, it does not inherit it.** The samples are written in the
  words of the tree, and the folding of the case at a word outside Latin works only under UTF-8: a
  service launching the same work goes with an empty locale, and the guard does not find its word —
  that is, it lets the turn through, saying nothing about it. There is nothing to notice this by on
  one's own machine: the terminal of the developer goes under UTF-8.
- **A turn in which the executor asks the owner to sign in or type a password does not end.** The
  stand, the sign-in and the accounts for the check are prepared by the agent. An obstacle before the
  request — a field that does not accept input, a foreign extension in the browser, a profile that
  disconnected — is removed by the agent. The agent hook on the Stop event refuses such a request.

- **Whether a turn may end by what was said in it is judged by a model, not by word samples.** The
  package lays out the text of an agent hook for the Stop event; the hook reads the owner's latest
  words, the final reply and the calls of the turn. Open work is not its to judge: the exit guard
  measures it. The hook refuses a turn that leaves undone the work the owner's latest word ordered,
  asks what is already answered, states a fact with no output, admits a miss with no record or leaves
  the record unsent.

- **The refusal of the model names itself by a fixed mark.** It starts with `BLOCKED by
  turn-judge:`, and refusals are counted by that mark in the transcripts.

- **Whether a question to the owner may leave is judged by a model.** The package lays out the text
  of an agent hook for the question tool; a refusal of another check is never a reason to hold the
  question, and a held one starts with `BLOCKED by ask-judge:`. The approval of a plan leaves after
  the calls of the roles the plan needs: a light plan of a tree that names such plans needs none.
- **While the night runs, a question window is refused, and the refusal names the default.** The night
  is read by the measurer of the task flow, after the line of the end of its work too. Under a list of
  words a record with no word of the owner passes the question. So do a broken engine and a missing one:
  a false refusal would lock the conversation with an owner who is back. The window of the host that
  approves a plan is not refused.
- **While the night runs, a question of a guard is a refusal.** A row of the decision table that
  answers `ask` before a call refuses at night and carries the text of its window. A broken engine
  leaves the window, as by day.
- **A night engine past its limit refuses the action.** It judged nothing, so the question, the entry
  into the plan mode, the question of a guard and the permission window are refused. The refusal names
  `RT_NIGHT_CALL_LIMIT` and the move of a night: retry once, then take a way that opens no window and
  write the question into the morning list. The processes of the engine end with it. By day the
  refusal stands too: whether the night runs is not known then.
- **While the night runs, the entry into the plan mode is refused.** The mode is left only through an
  approval window. The exit passes.
- **While the night runs, the permission window of the host is refused.** The guard of the event
  `PermissionRequest` only refuses. It passes the exit of the plan mode and the question tool, and an
  edit of the morning list while the engine answers in time. A window the host opens past that event is
  seen by nobody.
- **At night a refusal of the turn exit calls nobody.** The action of a state is the night one, and the
  closing words ask for no word of the owner. The refusal of the conscience guard closes the same way
  while the engine answers in time. The hold of own background after the owner's stop takes no night
  words.
- **The line of the end of work is named as an exit only where it releases the turn.**
- **A turn the host ended after refusals in a row is named at the start of the next one.** Only the
  host knows it ended a turn: with no record of the host nothing is said.
- **The guards of the turn exit and of night questions read the morning list in the handover directory of the tree profile.**

## What is out of scope

- The guards of an edit of a file and the rules gate — a neighbouring subdomain.
- The handover of a session and the entry into a new one — a neighbouring subdomain: nothing is
  refused there, there a file is written and a text is put.
- The checks run by a command, not by a hook: their subject is the tree, not a turn.
- The boundary of a state in the texts of the work — a neighbouring subdomain: there the prose of the
  rule and the patterns is judged, not a turn.

## Contract

The surface is the files of the hooks the tree calls at the event of the end of a turn. The refusal
comes as the decision `block` with the text of the reason; silence means the turn is allowed. The
conscience guard asks whether the owner's stop stands by `rt-kit stop <engine>`, and by the engine on
node with no binary: subdomain `decide-binary`.

### Refusal codes

Not applicable: the guard answers with a decision and the text of a reason, not with a code.

## Data

The guards have no data of their own: they read the record of the turn, the progress of the work and
the plan in the task folder.

## Screens and states

There are no screens.

## Cross-cutting requirements

### Locales

The texts of the refusals are in the language of the tree.

### SEO

Not applicable: the guards give nothing outward.

### Mobile layout

Not applicable.

### Several objects

Not applicable: a guard judges one turn of one session.

## Decisions

- **Refusing in favour of the work.** At its own breakage the guard lets the turn through: a broken
  guard has no right to jam the conversation. A missing command and an expired limit are refused, as
  the subdomain of the dispatcher states.
- **The signs are taken from the record of the turn, not from the network.** A network call at the end
  of a turn falls together with the connection and would refuse the work instead of a miss.

## Open questions

None.

## History of changes

- 2026-08-19 — the subdomain was split out of the spec of the guards: the scenario file had outgrown
  the length limit, and the subject in it was double.
- 2026-08-20 — the guard of the statements was created: what is said to the owner about the state of
  the tree is confirmed by a command of the same turn.
- 2026-08-21 — the handover of a session and the entry into a new one were split into a subdomain of
  their own: the scenario file ran into the length limit again, and the subject in it was double —
  what refuses a turn and what carries the work between the sessions.
- 2026-08-22 — the boundary of a state went into a subdomain of its own: the agreement about it was
  merged in here and by the same change took the scenario file past the length limit, and the subject
  in it was double — the guard refusing a turn and the check reading prose.
- 2026-08-22 — the guard of the window learned to read the threshold of the squeeze: where it is
  declared, the reminder calls to go on working, and the refusal became an insurance.
- 2026-09-06 — the guard of the exits refuses by name a turn that ended with waiting for the word of
  the owner: at a consumer tree three turns in a row ended with the phrase "waiting for your word"
  with the instruction to work without stopping not cancelled.
- 2026-09-18 — the waiting guard refuses a turn that started or reran a run and put no wait on its
  end: a rerun went through between other things, and the owner found the green run first.
- 2026-09-18 — the third sign of the guard of the conversation: two answers «recommended» in a row
  close the remaining questions by assumption, and the next menu is refused.
- 2026-10-09 — the guard of the conversation went into a subdomain of its own: the scenario file ran
  past the length limit again with two new scenarios of that guard.
- 2026-11-15 — the guard of the exits asks the engine of the task flow for a verdict. The rules of its
  tiers are removed with their scenarios: the second pass, the open epic, the written plan, the
  closed stage, the unpushed commits, the handed-in work and the keys under two names. The subdomain
  of a turn under an open epic is removed: the epic is measured by the description. The agent hook
  of the Stop event no longer reads the progress and the epic table: scenarios `SC-AK-1362` and
  `SC-AK-1364` are removed with the waiting line and the handed-in work it judged.
- 2026-11-22 — the agent hook of the Stop event no longer lets a turn end on a word to stop: the
  owner stops the work by Esc. It lets a turn end while a background task of the session still runs
  and the reply names the task and the step that goes on by its notice.
- 2026-11-24 — the agent hook of the Stop event lets a turn end on the owner's word to stop or to
  wait again, next to Esc.
- 2026-12-01 — task RT-3832: a hung engine of the night passed the question and the permission window.
  It refuses them now. Scenario SC-AK-2069.
