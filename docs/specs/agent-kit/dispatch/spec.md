# The dispatcher of the agent's events

**Status:** in force · **Revision:** 2026-12-07 · **Scenario prefix:** `SC-AK`
**Depends on:** `layout` — the record of the declaration is written by the layout
**Laws:** `verifiability`, `work-conduct`
**Procedures:** none

## Why

The agent calls a hook by a process of its own and gives every one of them the same input. While
every guard parsed that input itself, one tool call cost more than a hundred parses of one text:
eighteen guards at six or seven calls of the parser in each. The subdomain names what must be true at
that: who reads the input, who checks the call sample and what the dispatcher does with the refusal
of a branch.

What each guard judges the subdomain does not touch at all — those are neighbouring subdomains: the
edit guards and the turn-closing guards.

## Terminology

- **An event** — what a hook is subscribed to: a tool call, its completion, the end of a turn, the
  start of a session, the compaction of the context.
- **A branch** — a guard that declared this event by an `rt-hook` line in its header. The file stays
  the same, only who calls it changes.
- **The call sample** — the expression at the declaration of the event: the names of the tools the
  branch is called on. An empty sample means "on any".
- **A direct call** — running a guard without the dispatcher: that is how the scenario suites and a
  person call it.

## Rules

- **An event of the agent is called by the dispatcher, not by a list of guards.** The dispatcher
  reads and parses the input once, puts the fields into the environment and calls the branches of the
  event. The measurement of the tree where this was counted: 826 milliseconds per call before and 441
  after.
- **A large input travels to the branches by the input stream only.** In the environment it passes
  the limit of the system: every command after it fails, no branch is found, and the call goes on
  unjudged.
- **The call sample is carried by the header of the guard itself, and the dispatcher checks it.** A
  list written out separately would diverge from the set of files at the very first guard added, and
  there would be nothing to notice that by: the guard simply would not be called.
- **The sample is checked against the name of the tool whole, not against a piece.** Otherwise the
  sample `Edit` would catch `NotebookEdit` too, and the branch would judge a call it has nothing to
  do with.
- **The subject of the check is picked by the event: the tool name where there is one, the kind of
  the start where there is none.** At the entry into a session there is no tool name, and the sample
  there names the kind of the start — a start, a continuation, a compaction, a clearing. A check
  against an empty name never matched once: not one entry hook was called through the dispatcher, and
  the session began without the body of laws, without the glossary, without the state of the work and
  without the handover of the previous session. There is no refusal at that — a zero code and empty
  output, that is exactly what the rule of the entry calls indistinguishable from a broken one.
- **All the event declarations of a file are read, not the first one.** A guard has the right to
  stand on two events at once, and the setting of the agent knows this — while the dispatcher read one
  line and never called the second branch once. The silence at that is complete: from outside such a
  guard is indistinguishable from one that looked and let through. A declaration matched — the branch
  is called once, however many lines matched.
- **The refusal of a branch arrives as a decision in the output on a par with the exit code.** The
  turn-closing guards refuse by a decision and leave with zero: the dispatcher, looking only at the
  code, went on and glued their object together with the output of the next branch — and what is glued
  does not parse, and the refusal vanished whole. Three forms are refusals: the block decision, the
  denied call and the denied permission window of `PermissionRequest`.
- **A refusal said into the error stream reaches the executor.** The error stream of a branch on a
  successful move is noise, and it does not go outward; on a refusal it is the reason itself. A guard
  printing its refusal there arrived as a line about a broken file — at a whole file and an
  understandable text nobody saw: in one session two refusals vanished that way in a row. The name of
  the branch is named only where both streams are empty — then there really is nothing to fix.
- **A refusal at a non-zero code goes to the error stream as well.** At the code 2 the agent is given
  only the error stream, and a refusal printed only to the output stream arrived empty: a guard that
  said its reason in words was read as a silent one.
- **The refusal of a branch is given to the agent as it is, and the branches after it are not
  called.** The exit code and the output belong to the guard: the dispatcher does not rewrite them and
  adds no text of its own to them.
- **The answers of several branches reach the agent as one object.** Objects printed one after
  another are no longer one answer, and the agent reads them as raw text: the laws and the handover
  of a session start arrived cut. The texts of the context and of the system message are joined by an
  empty line, the plain text of a branch goes into the context in the place of its branch, never
  after the objects, and the other fields are taken in the order of the branches. An answer that
  parses but is not an object — `null`, an array, `true` — is taken as plain text. An event without a
  context field keeps the text in the system message. A single answer is given out as it is, with its
  trailing line breaks folded into one, except at the start, where even one answer becomes an object
  with the context field; where the agent has no parser, the answers are glued as before.
- **Before a compaction the answers of the branches stay plain text, the order line first.** The
  host passes plain text to the summary as its instructions, and a system message reaches the session
  and misses the summary; see `start-output`.
- **At the start the branches go in the order of their declared places, and elsewhere by file name;
  names are compared by bytes.** A branch declares its place by `# rt-start: <place> <ceiling>`, and
  one with no place goes after every one with a place. The byte order keeps one tree answering in one
  order on every machine, whatever its locale.
- **What is laid out and needs a record in the setting of the agent reaches it.** A guard is called
  not by a file but by a record, and one laid out without it is indistinguishable from a working one
  from outside: the file lies there, it is committed, the audit is green — and the call its body is
  written for it never sees. The record is written by the layout itself, by the same move it puts the
  file by; the printed piece with a request to insert it by hand stays where the setting cannot be
  parsed as JSON.
- **A record in the setting of the agent only adds.** Not one record standing there is rewritten or
  removed — neither a package one nor a foreign one: a tree that removed a guard by its own decision
  is not punished by an edit. The argument the package formerly wrote nothing there by — the silent
  loss of what did not match when merging foreign JSON — is removed by construction: there are as
  many events as lines, and there is nothing to replace at the write.
- **A new record of the dispatcher carries the declared limits of its guards and the app's own
  limit above them.** The app ends a hook at the limit of its record. An ended hook gives no
  decision: the call passes as if the guards were silent. The guards of an event run one after
  another in one hook, so their declared limits add up. The app's default is left to the rest.
  Without a declared limit the record has no field. A standing record with a smaller limit is not
  rewritten. The layout names it with the number and the place, and the check of the layout refuses.
- **Every branch runs under a limit and is refused past it.** The app's limit covers the whole
  dispatcher, and one slow branch would spend it for all the branches after it. The limit is the one
  the branch declares; with none or zero it is 300 s, on the prompt of the owner 8. The variable
  `RT_HOOK_LIMIT_<NAME>`, named after the file, raises it. Past the limit the branch ends with
  everything it started, with the code 124. A tool call, its permission window, the end of a turn and
  the end of a helper's turn are refused, naming the branch and the variable. Every other event is told in one answer, and
  the branches after it run; on a session start, a prompt and a completed call the words go into the
  context. The delivery guard declares 3600 s: on the opening of a PR it measures every done step of
  the plan again, and those checks take tens of minutes. Under the default no such PR opens.
- **The record of the event bounds every limit.** The dispatcher reads the smallest `timeout` of its
  commands for the event in `.claude/settings.json` and `.claude/settings.local.json` of the project.
  A command with no field counts as the app's default: 600 s, on the prompt 30. Each file is read
  apart: one that does not parse or names no command leaves the entry of the other in force, and with
  no entry read the default stands. A tenth of the record is kept back, from 3 to 20 s, so the refusal
  is written before the app ends the dispatcher. The probes made after the record is read share what
  is left before that part. A branch with nothing left is not started and counts as past its limit. A
  refusal of a limit cut this way names the `timeout` field instead of the variable. Probes that spent
  all that was left and got no answer are refused the same way: the refusal names the field and no
  command, since a probe never started says nothing about its command.
- **The input and the streams of a branch are files.** A process the branch left behind does not hold
  the dispatcher, and it lives on after an ordinary exit. With no temporary file, or with the input
  written in part, no branch runs: the refused events are refused, the others are told. After
  each branch the directory must still take four bytes for a character of its answer and 4 KB more:
  an answer cut by a full disk is refused the same way. The refusal names the directory of temporary
  files, which the owner frees or fixes in their terminal.
- **The refused events are a tool call, its permission window and the end of a turn.** The window of
  `PermissionRequest` is refused where a call is: past the limit of a branch, with a branch that
  failed or does not parse, with an unusable command, node or file next to the dispatcher and with no
  temporary file. There any non-zero code of a branch refuses the window, while a call is refused by
  the code 2 alone. The host reads only its decision with the code 0 there, so the dispatcher writes
  that form itself, also with a file next to it lost or of another version. The way out of a merge and
  the install of node pass the window as they pass the call.
- **Without a working command of the hooks, the limiter or the facts, a tool call, its permission
  window and the end of a turn are refused.** The commands are node, jq and perl. Each one runs a piece of code and prints
  what that code asks for: a command found that does not is refused like a missing one. Every probe
  has a limit: 10 s, on the prompt 8; `RT_HOOK_LIMIT_PROBE` raises it to 30, there to 8, and the
  record bounds the probes after it is read. Perl is probed under a limiter of the shell itself, the
  others under perl once it has answered. With no working perl, node is only looked for. With no
  facts perl is only looked for. With no limiter only perl is probed, and node and jq are looked for.
  The dispatcher parses the input and joins the answers of the branches itself and runs no jq of its
  own. The node of PATH is probed once, and the refusal names what that probe gave. The limiter and
  the facts are files of their own: present, loading to their last line and of this version — every
  function a branch sources from the limiter is there. The refusal names the
  command and its path, who restores it in their own terminal, and the whole PATH it saw. It ends
  with the two moves of every refusal. Events that cannot be refused get the words about the miss as
  a message, and no branch is called. A repeated end of a turn is released with a line in the
  journal. The way out of an unfinished merge passes, also while node, perl or a file is unusable.
  With no jq the command of the call is not read, and nothing passes.
- **A node that does not serve the tree is replaced from nvm, and with none the action is
  refused.** The pin of `.nvmrc` at the strict root judges the node of PATH: the root of the
  session, with none named the tree of the hooks. With no pin there a node of 20 or newer serves; an
  alias is not a pin. A node that does not serve gives way to one under nvm that serves and runs. With
  no pin the pins of the hooks and of the copy of the call help to find it, and then the highest node
  of nvm of 20 or newer. A pin of another root never refuses. The refusal names the pin or the
  floor, what PATH gives, where nvm was searched and two ways out.
- **A pin older than 18 is refused.** The checks of the hooks do not run on such a node, and a branch
  whose engine fails lets the action through. The refusal asks the owner to raise the pin and offers
  no command. The git hooks refuse such a pin too: the commit message hook outside `CI`, the push
  before its first step.
- **One command installs the node and passes while it is refused.** It is the line of the refusal,
  `source "${NVM_DIR:-$HOME/.nvm}/nvm.sh" --no-use && nvm install <version>`, alone in the call.
  Without the key, loading nvm with no default version ends with the code 3. It passes only when jq
  and perl run and nvm is installed where it looks. When the very version the line installs stands
  under nvm and does not run, no command is offered: installing it again changes nothing, and the
  refusal asks the owner to reinstall it. Another installed version that serves and does not run is
  named beside the command, with the reinstall for an install that answers it stands already.
- **With no runnable binary of the kit, a tool call, the permission window and the end of a turn are
  refused.** On every event the dispatcher starts `rt-kit --version` once, from
  `.claude/rt-kit/bin/rt-kit`, which `agent-kit sync` lays. An answer that does not begin with
  `rt-kit ` counts as no binary; a binary of another version runs, and `sync --check` names it. The refusal names the platform and the install command: `binaryInstall` of
  `.claude/rt-kit.json`, else `npx agent-kit sync`. That command passes alone in the call, and the
  way out of a merge passes too. On a platform outside darwin-arm64, darwin-x64, linux-x64 and
  linux-arm64 the refusal names the four. Any other event is told what went unjudged. Scenarios
  SC-AK-2507, SC-AK-2508 and SC-AK-2509, held by the subdomain `rust-binary`.
- **On the event of a stop a branch that failed releases the turn and writes «движок упал» to the
  journal.** A stop nobody decided is written, never taken for a verdict. The release of a repeated
  stop after an expired limit is written the same way.
- **The next prompt of the owner starts with the failure the journal holds, once.** A turn released
  by a failure reads to the executor the same as one released by the scenario, unless it is told. A
  prompt answered by a message about a missing command leaves the failure unread.
- **A guard called directly works as before.** It asks the environment for the fields and parses the
  input itself when there is no environment. Otherwise the scenario suites would check not the guard
  but the dispatcher.
- **The input stream is read by a command, not by a substitution.** A substitution goes in a subshell,
  and what is remembered there dies with it: the first call would read the stream out, the second
  would get emptiness — and the guard would let through a call it was bound to refuse.
- **The refusal of a closing guard is checked on the link with the dispatcher, not on the guard
  alone.** The guard refuses by a decision in the output and leaves with zero, and whether that output
  reaches the agent depends on the dispatcher: the declaration of the event, the search for the branch
  and the giving out of the output lie in it. A guard whose refusal is lost on the way does not count
  as protection, and its silence reads as agreement. A hand-written branch does not show this — it
  checks the giving out of the output and does not check that the real guard is called at all.
- **A broken dispatcher does not jam the work.** No event as an argument, an empty or unparsable input
  — an exit with zero: this is the same rule of refusing in favour of the work the guards themselves
  live by. An unusable command, node or file of the dispatcher is not such a breakage.
- **A branch that left with a non-zero code and said nothing is named by name.** Such an outcome is
  indistinguishable from a refusal on the merits from outside, and there is nothing to fix it with:
  the dispatcher mutes the error output of the branches, and nobody knows which file is broken. The
  name is named by the dispatcher itself — otherwise nothing speaks about a broken branch.
- **A branch that does not parse names the commands that restore it, and exactly those pass.** A merge
  of the base leaves conflict markers in the guards themselves, and such a guard refuses every call,
  the one that takes the markers off with the rest. While a file of the guards does not parse, the
  restore of the guards of this side, all or one by its file, and the undoing of the merge, the rebase or
  the cherry-pick pass unjudged, alone in their call, while one of the three goes on; with the guards
  whole, and outside of the three, they are judged as before: the restore would drop an edit nobody
  committed. A guard one side deleted has no text of this side, and the restore stops on it. Markers in
  the dispatcher itself are outside: every call is refused then, and the tree keeps them out of its
  guards by the attribute `-merge`.

- **A model check is connected by a record of the kind `agent`, which the layout writes from the
  declaration in the file of the check.** The file of a model check is a text a model follows, and
  laid out without a record it is indistinguishable from a working one: a release that takes the
  script checks of the conversation away would leave the tree with nothing in their place. The check
  declares its event, its pattern, its limit, its model and the words added to the call in one
  comment of its own file; the layout holds no list of model checks. The record does not go through
  the dispatcher, so a tree that did not take the dispatcher gets it too, and a moved directory of
  hooks is named in it. A host that runs no hooks of the kind `agent` names the check in `skip`.
- **A model check that finds no file of its own, or whose read is refused, lets the call through.**
  The words of its call name its own file, tell the model to look for it in the directory of the
  session and then upwards to the root, taking the first directory where the file itself lies — a
  stray `.claude/` in a subdirectory does not stop the search — and say: no file or no read, shown
  only by its own Read by absolute path, lets the call through and judges nothing else. A copy where
  the check is not laid out has nothing to judge by: on 15–21.11 a model check that did not find or
  read its file refused calls in a row. The price: a session whose permission mode refuses the Read
  runs with the check off, and nothing records it.
- **A record that stands is neither doubled nor rewritten, and one that differs is named.** The
  settings are a file of the tree. Other words, another pattern and a limit below the declared one
  are named and refused by the check of the layout; another model and a higher limit are named only,
  so a tree with no access to the declared model can change it and stay green. A record with no
  model, or an empty one, where the declaration names one is refused: the check then runs on the
  host's model, and on 28.11 the question judge of a consumer held a lawful window on it. Each
  refusal names its way out: a smaller limit — raise `timeout` to the declared one or remove the
  record and run sync again; a missing model — remove the record and run sync, or set a model of the
  tree's own.
- **A file of a model check that lies on disk with no record calling it refuses the check of the
  layout, and the refusal names the `skip` id as the way out.** A tree whose host runs no hooks of
  the kind `agent` must be able to leave the file out and stay green.
- **Settings that do not parse are not edited.** The layout names the checks still to connect and
  prints the ready records to insert by hand; a check counts as connected when the call `Read the
  file <path>` of its file stands in the text. The same holds for settings whose `hooks` section is
  not an object or whose list of an event is not an array.
- **A refused record anywhere in the layout stops the writing of every record, the model records
  included.** A tree whose directory of hooks is moved gets the model records and no record of the
  dispatcher, and the layout names that mixed state.

## What is out of scope

- What each guard judges: those are the neighbouring subdomains.
- The calls of git by the dispatcher itself have no limit: git is not a command of the hooks.
- The calls of jq that gather the answers, word the dispatcher's own lines and merge them have no
  limit. A refusal of a branch or of the dispatcher does not go through them. A jq that answers under
  a limit and hangs there holds the dispatcher until the app ends it: the words are lost, and the
  branches left are not run.
- The app ending the dispatcher at the limit of its record is not turned into a refusal. A record of
  the dispatcher in the settings of the user is not read.
- The end of a session: the app ends its hooks on a budget of its own, a second and a half by
  default, and the limit of a branch is longer than that.
- With no limiter file the probe of perl and the parse of the input run under no limit: that is two
  failures at once, the file and a command that hangs.
- A branch that exits with a code other than 0 and 2 on a tool call does not refuse it.
- A hook wired past the dispatcher: it runs under no limit of a branch, and on a command that runs no
  code it passes.
- A node of volta, fnm or a package manager: it is not searched, and the owner adds it to PATH.
- The order of the branches inside an event other than the start: it is derived from the file names
  and does not count as a separate agreement.
- Merging guards into one file: what changes is the entry point, not the construction.
- Returning into the setting a record the tree took out of it: the layout says what is missing and does
  not restore what was removed by the decision of the tree.

## Contract

The dispatcher is called with the name of the event as an argument and gets the input as a stream. The
answer is the exit code of the branch that first returned a non-zero one, and its output; not one
branch refused — zero. Its own refusals — an unusable command or node, an expired limit, no
temporary file — go as a decision in the output with the code zero.

### What it is called in the interface

Not applicable: the harness of the agent has no screens.

### Refusal codes

Not applicable: the dispatcher names no codes. The exit code of a branch is not rewritten. The one
code of the dispatcher's own is 2, for a refusal without the limiter that writes the decision.

## Data

The map of branches and the probe store are kept in `.claude/rt-kit/cache/`, outside history, as the
subdomain `dispatch-binary` states. The fields of the input travel to the branches by the
environment: the tool name, the command line, the edit path, the working directory and the input
whole. The input and the streams of the branches are files of one temporary directory, removed when
the dispatcher exits.

## Screens and states

There are no screens: this is the harness of the agent.

## Cross-cutting requirements

### Locales

The text of a refusal belongs to the branch. The dispatcher's own refusals are in the language of
the rules layer.

### SEO

Not applicable.

### Mobile layout

Not applicable.

### Several objects

Not applicable.

## Decisions

- 2026-08-23 — the subdomain was split off from the spec of the edit guards: that one had outgrown the
  length limit, and the dispatcher has a subject of its own — not what the guards judge, but who calls
  them and in which order.

## Open questions

- `Q-D-1` — the order of the branches inside an event other than the start is derived from the file
  names. While there are few branches this is unnoticeable; whether a declared order will be needed
  the first case will show, when it matters to two branches which comes first. For the start it is
  closed: the start hooks declare their places.

## History of changes

- 2026-12-07 — task RT-3999: the dispatcher runs in the binary as `rt-kit dispatch`, and the entry
  hands it the event. The shell body of the dispatcher and `answers.sh` left the package; the
  refusals over an unusable `answers.sh`, over the functions of `time-limit.sh` only the shell
  dispatcher reached and over a `jq` that hangs on the input or on an answer are removed. Scenarios
  SC-AK-2042, SC-AK-2067 and SC-AK-2070 lost those clauses and keep their numbers; the rules of the
  binary stand in the subdomain `dispatch-binary`.
- 2026-12-07 — task RT-3998: the dispatcher refuses an event with no runnable binary `rt-kit` and
  names the install command. Scenarios SC-AK-2507, SC-AK-2508 and SC-AK-2509.

- 2026-12-06 — task RT-3965: the start branches go in their declared places by bytes, every start
  answer is an object with the context field, and the answers before a compaction stay plain text.
  Scenarios SC-AK-2381, SC-AK-2382 and SC-AK-2385, held by the subdomain `start-output`.

- 2026-12-01 — task RT-3832: the dispatcher refused the permission window of nothing but a branch
  that said so, and past a limit or with a broken neighbour it opened. Scenario SC-AK-2070.
- 2026-12-01 — task RT-3797: a branch without a declared limit, a hung probe of perl and a hung parse
  of the input ran until the app ended the dispatcher, and the action passed. Every one has a limit
  inside the record of the event now. Scenarios SC-AK-2065, SC-AK-2066 and SC-AK-2067.
- 2026-12-01 — task RT-3797: under the default limit the delivery guard refused the opening of a PR
  whose steps take longer than 300 s. It declares its own limit. Scenario SC-AK-2068.
- 2026-12-01 — task RT-3796: a command that is found and runs no code, and a node that did not serve
  the pin, passed in silence. They are refused now, and one command installs the node. A pin older
  than 18 is refused by the owner's word. Scenarios SC-AK-2063, SC-AK-2064, SC-AK-2049, SC-AK-2050
  and SC-AK-2051.
- 2026-11-30 — task RT-3780: a missing command, a missing limiter and an expired limit of a branch
  passed in silence. They are refused now, and the record of an event has room for the refusal.
  Scenarios SC-AK-2061, SC-AK-2062, SC-AK-2042 and SC-AK-2060.
- 2026-11-22 — task RT-3423: a model check with no file of its own or with a refused read lets the call through.
- 2026-11-20 — the layout writes the records of the model checks from the declaration in the file of each check: the rules and the scenarios SC-AK-1766 to SC-AK-1774.
- 2026-11-15 — the scenario of the line about a failure at the start of the next turn left for the
  subdomain `docs/specs/agent-kit/turn-guards/flow-script/exit/` with its number; the rule stays
  here.

- 2026-11-05 — the answers of several branches reach the agent as one object.

- 2026-08-23 — the subdomain was created.
