# The place of an edit

**Status:** in force · **Revision:** 2026-08-23 · **Scenario prefix:** `SC-AK`
**Depends on:** none
**Laws:** `verifiability`, `work-conduct`
**Procedures:** none

## Why

The rules layer is edited by the same executor the rules layer governs, and the difference between "I
carry out a rule" and "I edit a rule" is visible in the tree by nothing: a laid-out copy lies next to
the ordinary files and is edited the same way. The edit reaches the disk and does not reach the place
where the miss is fixed.

The subdomain names where every kind of rules-layer text is fixed — the package source, the override
of the tree, a file of the tree's own — and what happens to an edit put in the wrong place. The
layout itself is a neighbouring subdomain: the subject there is different, there files are put, and
here the place of an edit is judged.

## Terminology

- **A laid-out copy** — a file put by the package; it is recognised by the header
  `rt-kit v<version> · <resource> · <digest>` at the start.
- **A source** — the resource file in the tree the package is carried by; a consumer tree has no
  source.
- **An override** — a file of the tree in the overrides directory, merging with the package resource
  by the heading of a `## ` section.
- **Overwriting** — writing a file whole over an existing one: the write tool, a redirection, `tee`
  without appending, copying over. Appending at the end does not count as overwriting.

### What it is called in the interface

These guards have no interface: only the executor sees them — as the text of a refusal in their own
turn.

## Rules

- **An edit of a laid-out copy is refused at the minute of the edit, not at the next layout.** One
  `sync --check` knew about it, and it spoke in a foreign branch and in a foreign turn: the layout
  refuses over the edited file whole, and the price is paid by whoever edits a neighbouring resource
  that day.
- **The refusal names the resource and the address where the edit is held.** The address depends on
  whether the tree holds the source: at the package tree it is the source, at a consumer it is the
  override. A refusal without an address leaves the executor before the same choice the edit landed in
  the wrong place over.
- **The directory of the sources is asked of the tree profile, it is not guessed by the name.** A tree
  where the package lies differently would get the address of a non-existent file — that is, an
  instruction by which a new file is created next to it.
- **The guard judges the write, not the tool.** The same edit by a shell command is lost at the layout
  the same way an edit by a tool is.
- **The target of the write is taken from the command outright, not by a general sign of a write.**
  The general sign is wide on purpose — it holds the name of the interpreter too — and running a
  laid-out check would read as an edit of the check itself. A refusal on a read costs more than a
  miss: a guard that gets in the way of reading is switched off on the very first day.
- **The parse of write targets is declared once, and a hook that judges a write target calls it.** Two
  copies of one sign diverge silently: each is fixed on its own, and neither says the rest stayed
  blind. The parse has a suite of its own, so that a failure names the parse and not the guard that
  called it. The rules gate and the guard of overrides ask it too: each of them held a parse of its own
  and saw none of the forms the shared one had learned. A suite refuses a pattern of a writing command
  in any other hook: the forms it knows are its cases, and the name of the function does not matter.
  Answers of another kind stay apart. The profile of the shell says whether a command writes at all and
  which paths it names; the rules gate, the reuse guard, the course of work, the linter after an edit and
  the forecast of the next refusal ask it. The engine of tasks judges the steps of a task by a parse of
  its own. Two hooks keep a pattern outside the suite: the script reader, for the one script a call puts
  itself, and the linter after an edit, for `git mv`.
- **A command is cut into words sign by sign, and a writing word names its targets.** A quote, a
  separator, a substitution and a torn line are the borders of a word; a pattern over the whole line
  saw them only by chance, and `sed` with `;` in its expression, `perl -pi`, a copy into a folder and a
  path with a space went past. The words answer three questions: what a call writes, which code it
  hands to an interpreter or to a shell, and who reads the body of a heredoc. A command handed to a
  shell is read again, to the fourth shell inside it. A copy into a folder names the file it makes there;
  a folder without a slash at the end is asked from the disk. Not seen: a redirection inside backquotes,
  a group in braces that takes a body by a pipe, `case` inside a substitution, arithmetic over several
  lines, a command of a container or of another machine, a command held by a variable and the second
  `-exec` of one `find`. A file the text does not name stays unnamed: one `xargs` takes from the stream,
  `{}` and a loop over a mask. No words of a write here: `dd`, `truncate`, `rsync`, `ln`, `patch`, `git apply`,
  `sort -o`, `curl -o`, a write by the code of `sed` or `awk`.
- **The directory is followed call by call inside a command handed to a shell and inside a script file.**
  A relative path stands from the directory its call stands in, and not from the first `cd` of the text:
  one `cd` moved or dropped the paths of every call around it. A subshell gives the directory back, and a
  function only declared enters nothing. The root of the tree by its name and by `git rev-parse` keeps the
  path in the tree; a directory the text computes otherwise leaves the path out, and so does one above the
  tree. Not followed: `cd` on the line of the command itself, `cd -`, `popd`, a directory given by a key
  of the command (`env -C`, `pnpm -C`, `git -C`). A `cd` under a condition, in a pipe behind its first call
  or in the background counts as done; a path given by a variable is not joined, and a variable without a
  literal stays in the path as it is written.
- **The code of an interpreter is read apart from the words of the shell.** The calls that write and the
  calls that run a command are known by their names; the language is not parsed. A name gets the last
  value given to it above; a list of words, a loop over one, several names at once, a typed name and a
  field count. A call goes on over the lines until its bracket closes, and a call inside a string or a
  comment is text. A command the code runs, by a string or by a list of words, is read as a command of the
  shell. Not seen: a path the code puts together from parts, takes from the arguments of the script or
  hands to a function, a path without an extension, a bare name, a call under a name given anew, a
  dictionary, a named list of rows, a value a function returns. A string that only looks like a redirection
  counts as one, and so does a name given to an argument of another call and a list on the line of a write.
- **The parse tells a file written whole from a file added to.** The guard of overrides judges only the
  first; `>>`, `tee -a`, an edit in place, code that opens a file to append and code that reads the file
  it writes keep what stood there. A read after the write keeps nothing, and each call of a line is judged
  by its own mode. That guard reads no script files: a whole write inside a script is not seen by it.
- **Without the module of words a guard passes the action and stays silent.** A broken parse does not
  stop the work: no target is named, and nothing is written into the error stream. Without the module of
  code only the code is not read.
- **The body of an interpreter without a write gives out none of its paths.** Inside the body there is
  nothing to parse a foreign language with, and everything looking like a path is taken from there; a
  body holding not a single write call gave out its paths on a par with one that writes. A command
  that loaded a laid-out helper and printed its answer was forbidden as an edit of that helper —
  three times in a row in one session, and not one call wrote anything. A body that does write gives
  out the paths of its write statements, and through a variable the last path given to it above. What
  a statement reads, runs or copies from is not a target; a call counts as a write only with its
  bracket, so the word `mkdir` in a string is text.
- **A path inside a string the script writes or substitutes is the content of the write, not its
  target.** A script that edited a work file and named a laid-out copy in the text of a new line was
  refused by the name of the copy it never opened: a string `replace(` counts as a write line, and
  every path-like word of the line was taken. The argument of `.write(`, `.write_text(`,
  `.write_bytes(` and of a string `.replace(` and the data of `writeFileSync` are cut before the
  parse; the address of the call stays. `os.replace(source, target)` is a transfer, and its
  arguments stay.
- **The body of a heredoc is data of the command, and the shell parse does not read it.** A markdown
  quote line inside a body opens with the same sign as a redirection: a path standing in the quote
  was taken as a write target, and an edit that wrote nothing into the tree was refused twice by it.
  A body belongs to the call its mark stands in, to the pipe after it, or to whoever the same command
  runs the written file by: an interpreter or a shell reads it as code, for anybody else it is data.
  What stands before the body is named as before.
- **An arrow inside quotes is text of the command, not a redirection.** A string argument with an
  arrow in it — a message, the code of an interpreter — read as a write into the word after the
  arrow, and a command that wrote nothing was refused as an edit. A sign inside single, double or back
  quotes belongs to its word; a backslash outside single quotes escapes the next sign, a quote runs
  over the lines until it closes, and a comment ends its line. A comparison of `[[ … ]]` and `(( … ))`
  is no redirection either. The code of `bash -c` is a command and keeps its arrows.
- **A writing word is a command only at the start of its part.** `grep -n 'cp -r' <file> | head` reads:
  behind `sudo`, `env`, an assignment, `xargs` or `bash -c` the word is still the command, elsewhere an
  argument. Behind a runner the parse does not know, an interpreter named by a word of its own counts.
- **Muted output is never a sign of a write, inside a body either.** A redirection into the empty
  device and into the error stream is removed before the parse — by the same technique the shell write
  sign removes it. Otherwise a body that writes nothing gives out all its paths again: a command with
  an edit of one file and a run of a check next to it was forbidden by the path of that check.
- **A key with code belongs to its own interpreter, and an in-place edit to its own command.** The
  code of `-c` and `-e` is read only after the interpreter it stands by, up to the closing quote; a
  command line is split into its commands before the target of `sed -i` is taken, and the spellings
  `sed -E -i` and `--in-place` count as well. A variable the command gives a literal, a loop over
  literals included, is filled in before the target is compared with the tree; one the command gives two
  literals is left as it stands, and so is one that is given another variable. The terminal of an
  environment hands its command as a text, and that text is read as a command: one word in quotes, or
  without them the rest of the call. Not read: a command in quotes given to `watch`, `script -c`, `su -lc`
  and `npx --call=`.
- **A script file the command runs is read with the command.** An interpreter or a shell with a file,
  `source`, and a file called by its path: the text of the file is parsed the same way as the command,
  by the guard of the place of an edit and by the delivery guard alike; the delivery guard takes of it
  only the calls about a request. A file tracked by its repository, an installed package, a build and a
  file longer than 64 KB are not read. Not seen: a file fed through a pipe, a runner the parse does not
  name, a path the script computes or takes from its arguments, a script run by another script and one
  the same call writes. The guards of prose and of anchors read no script: they judge the text of the call.
- **A refusal of a compound command names the part it judged.** The call is refused whole, and the
  refusal says that the other parts did not run; a plain command gets no such words. A part that only
  reads is never named, and where the judged text stands in a heredoc or comes through a loop none is. The guard of the
  course of work says the same.
- **Removing a laid-out copy passes.** A removed file the layout puts anew, and that is how a copy the
  formatter rewrote is fixed.
- **Writing whole over a non-empty override is refused by a refusal of its own.** An override
  accumulates sections from different branches and sessions, and put whole it carries away all of them
  that this edit did not touch: the package text silently comes back in their place, the layout comes
  together, and the checks are green.
- **The refusal about overwriting names the size of what would be wiped.** The number of lines and the
  number of sections tell an override of three lines from one gained over half a year, and without
  them the refusal reads as a ban on the technique.
- **Appending at the end and editing in place pass.** They carry nothing away: the former sections
  stay where they were.
- **An empty override and an unwritten one are put whole.** There is nothing to overwrite in them, and
  a refusal would be a ban on creating one.
- **The copy of a sample for the work is assembled by a command, and the command removes the header.**
  While the copy was made by `cp -r` along a line the command printed into a hint, the header travelled
  into it and refused the very first edit of the request analysis — that is, the first move of any work
  — and the refusal led to editing the sample of the package instead of the copy. It was removed by
  three lines by hand, anew with every piece of work. The argument is the same one the package puts the
  draft of a companion by without a header: from the first edit this is the text of the project, and
  there is nothing to check in it. The sample itself still carries a header and is updated by the
  layout.

- **A laid-out file hides from the formatter, and a check watches this.** The guard of the place of an
  edit judges a call of the executor, while the formatter works as a hook of the version control
  system — that is, it edits a file already in the index, without a single call, and the guard does
  not reach it. This is held by the exception list of the formatter, and the list falls behind
  silently: the look of a laid-out file matches the look of the formatter by chance, until a line in
  the package is edited.
- **All the files with the layout header are judged, not a list of directories.** They have one sign,
  and a list of directories in the check would repeat the exception list from the other side — they
  would diverge silently.
- **The check is the tree's own, not the package's.** It reads the exception list of exactly this
  formatter, and a consumer tree may have another formatter or none at all.
- **A file in conflict the guard lets through on a par with a removed one.** Resolving a conflict does
  not change the content of the copy — the layout puts it anew — and an executor refused over it is
  left with a half-merged branch and without a lawful move: there is nothing to edit in the source, and
  an override does not remove a conflict.

## States

| The state of the edit               | What the executor sees                                                        |
| ----------------------------------- | ----------------------------------------------------------------------------- |
| a file of the tree's own            | nothing: the guards stay silent                                               |
| a laid-out copy, there is a source  | a refusal with the address of the source and the override as the second shape |
| a laid-out copy, there is no source | a refusal with the address of the override                                    |
| a gained override, a write whole    | a refusal with the size of what would be wiped                                |
| a gained override, an edit in place | nothing                                                                       |

## What is out of scope

- The layout itself: putting files is a neighbouring subdomain, here the place of an edit is judged.
- The merge of an override with the package resource: the guard knows it goes by section and says so,
  and it is done by the layout.
- An edit that came not from the executor: the formatter of the tree and the hooks of the version
  control system go past the events of the agent, and the guards do not see them.

## Contract

The surface is the events of the agent: editing a file and calling the shell. The answer of the guard
is either a pass or a refusal with the address where this edit is held.

### Refusal codes

Not applicable: the guard refuses a call before it is carried out, and such a refusal has no command
exit code.

| What happened                            | How it ends      | What it says                                             |
| ---------------------------------------- | ---------------- | -------------------------------------------------------- |
| an edit of a file with the layout header | the call refused | the resource and the address: source or override         |
| a write whole over a non-empty override  | the call refused | the size of what would be wiped and how to edit in place |
| a read, a search, removing a copy        | a pass           | nothing                                                  |
| broken input, no file                    | a pass           | nothing: a broken guard does not jam the work            |
| no parser, past the dispatcher           | a pass           | nothing: the dispatcher refuses before this              |

## Data

There is no storage of its own: the header is read from the first lines of the edited file, the
directory of the sources from the tree profile, the directory of the overrides from the environment
or by the default of the package.

## Screens and states

Not applicable: there are no screens.

## Cross-cutting requirements

### Locales

Not applicable: the refusal texts are single-language.

### SEO

Not applicable.

### Mobile layout

Not applicable.

### Several objects

The guards are one set for all trees, and the address of an edit depends on the tree: the one the
package is carried by has a source, a consumer has only an override. A tree that named no directory
of sources gets the second address, not an invented first one.

## Decisions

- **Two guards were created, not one.** The subjects differ: one judges whether this is the right
  file, the other whether this is the right way of writing. Merged into one, they would share the
  parse of the input and would diverge in their refusal texts silently. Rejected: one branch for both
  cases.
- **The header is looked for in the first lines, not across the whole file.** The guard stands at
  every edit, and the price of reading a file whole is at every one. Twelve lines are enough for both
  cases that push it down: the launch line at a scenario suite and the heading at a rule.
- **Overwriting is refused by the non-emptiness of the file, not by its content.** Taking apart what
  exactly the write would carry away is possible only by reading what will be put — and the guard is
  not given that. Rejected: comparing the sections before and after.
- **Appending at the end is let through.** A section standing at the end touches none of the former
  ones; refusing it along the way, the guard would forbid a lawful technique and would be switched off
  whole.

## Open questions

- `Q-EP-1` — the formatter of the tree edits a laid-out copy past the guard: it works not by a command
  of the agent but as a hook of the version control system. This is held by a list of names in the
  setting of the formatter, and the list falls behind silently.

- `Q-EP-2` — the rule "what lies on the layout path counts as laid out" is not carried out by the
  guard of the place of an edit: it judges by the header and refuses every file the header was met in.
  It has no layout path — for the kind of samples it is assembled from the setting of the tree, and for
  the rules the layout renames the resource, and there is no general way to assemble the address. The
  copy of the task folder sample is taken out from under this by a technique of its own — the command
  removes the header at the assembly — and the other kinds of copies, including the copy of the domain
  spec sample, stay.

## History of changes

- 2026-08-24 — the copy of a sample for the work is assembled by a command and the header is removed
  from it; the divergence of the rule about the layout path with the guard is written down as the
  question `Q-EP-2`.
- 2026-08-23 — the subdomain was created: the scenarios about the place of an edit moved from the
  layout subdomain, which had outgrown the length limit. The numbers were not recounted.
