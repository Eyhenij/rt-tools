# Editing the source of the rules layer — cold part

What the rule `agent-kit-source` handed over when cut to its statements, every article whole.

The rules package lives as sources in this tree: its resources lie here, here they are edited and
here what arrived from the trees that install the package is sorted out. Everything below is
unexecutable at a consumer of the package — there is no subject and nobody to call it — so the
package does not carry it.

The other half of the picture — the layout, the overrides, the tree traits and sending the cargo
upwards — is in the skill `agent-kit`: it is true for both sides, and a consumer reads only that.

## When to use

- A package resource is edited — a law, a rule, a pattern, a hook, a check, a role, a command.
- The proposals that arrived from trees are gathered, and it is decided what of them becomes an
  edit.
- The family of texts of one law is read — the rules under it and the patterns next to them.

## Order

An edit of a resource reaches a tree only through a build of the package: the launch line reads
the built output, not the resource sources. The order is always one and the same — edit, build,
lay out. A refusal on even one file writes nothing: half a layout is worse than a whole one.

```bash
pnpm run agent-kit:sync    # build the package and lay it out
pnpm run agent-kit:check   # build, write nothing, refuse on a divergence
```

Both commands first rebuild the package and only then read the built output: an audit that read
yesterday's build calls a divergence the very edit that never reached it.

**The place of an edit is held by a guard, not by memory.** It refuses an edit of a file with the
layout header at the minute of the edit and names the address: the package source — here it
exists — while as the second lawful form it names the override, for what is true only of this
tree. Before, only `sync --check` knew of this, and it spoke on the next layout, that is, in a
foreign branch and in a foreign turn: a copy is replaced by the very next layout, and until then
the audit refuses over the edited file whole and lays not one other — the price is paid by whoever
edited a neighbouring resource. Removing the copy the guard lets through: a removed file the
layout puts anew, and that is how a copy the formatter rewrote is fixed.

**A package text is weighed as laid out, not as written.** A laid-out copy carries the override of the
tree, and the length limit judges the copy: a law weighed 23038 characters in the package and passed, and
its copy with the override came to 24096 against 24000 — only the push set found it. After `pnpm run
agent-kit:sync` the text is weighed by `node tools/check-file-size.mjs`.

**A write over a non-empty override is refused by a second guard.** An override merges with the
package resource by section, and sections are added to it by different branches: laid whole, it
carries away those this edit did not touch, and the package text silently comes back in their
place. The refusal names the size of what would be wiped; appending at the end and editing in
place pass.

**The build cache goes stale silently.** The built output is taken from the cache while the
builder counts the input unchanged, and the audit reads yesterday's resources, calling the
divergence a layout one. It is cured by removing the built output together with a build past the
cache — one flag is not enough while the build directory is in place: a removed output the builder
restores from the cache without building a line.

Both layout commands now call a clean build themselves, and this is typed by hand only where the
builder is called directly, past the tree's commands:

```bash
rm -rf dist/agent-kit && pnpm exec nx build @rt-tools/agent-kit --skip-nx-cache
```

There is no trade of "slower but right" here: a clean build of the package takes 3.0 s against
3.3 s from the cache — measured 26 August 2026, repeated by that same pair of commands.

There are two signs of this, and by one alone the refusal is not recognised. The first: the audit
speaks of a file that is no longer in the source. The second: "the layout has not started: the
launch line reads the built output, and the resources were edited later", with the file it names
in place. The second sign reads like one's own unfinished edit, while it more often comes from
someone else's: the package resources are edited not only by the executor — the formatting hook
fixes them every time they land in the index, and such an edit holds no rollback. Over two
sessions this refusal took the push gate down five times, and not once had the executor touched
the edited file.

## The commands of this tree

Both are called here and nowhere else: one needs the editable resources and all the consumers at
once, the other the source texts of the family, which a consumer does not have.

| Command             | What it does                                                                  |
| ------------------- | ----------------------------------------------------------------------------- |
| `/agent-kit-digest` | gathers the accumulated proposals and observations into resource edits         |
| `/rules-review`     | reads the family of texts of one law and looks for what no check counts        |

Both bring their findings to a person and edit nothing themselves: the texts of the rules layer
act on all future sessions of all trees, and the owner decides on them.

## Sorting out the arrived proposals

The proposals arrive in the intake — by a send of its own from every tree, this one included.
They are sorted out here, where the editable resources lie and all the consumers are visible at
once: a tree that only installs the package has only its own half of the picture.

What the cargo is read by, what taking a record into work means and when it gets the marks of a
fix and of a release is said by the rule `cargo-triage`; the ready-made mark calls are in the
pattern `cargo-triage-mark`. The gathering itself is the work of the command `/agent-kit-digest`,
and from sorting out the cargo it needs one step: the list of what is not sorted out.

## Pitfalls

- **A release is not started from here.** Merging the package's request publishes nothing:
  publishing is a separate decision of the owner and a separate manual run. The gathering says
  what has accumulated for a release, and stops.
- **A release names its metric.** The run of the release has a required field: `<метрика>: вверх`,
  `<метрика>: вниз`, or `нет: <причина>` for a release of repairs. `tools/release-metric.mjs` refuses
  any other value before anything is built, and writes the line under the heading of the version. A
  metric is a name the reports show, with a resource name after it at most; the list stands in the
  command.
  How the metric is chosen is the pattern `task-flow-cycle`.
- **A resource the consumer does not carry out is never a package resource.** The sign is two
  questions to it: does the consumer have what it speaks of, and is there anybody there to call
  it. "No" to even one — the resource stays this tree's own resource, on a par with a package one:
  the same shape, the same law above, its own branch in the gate map. This is held by the boundary
  check, and it stands in the push gate.
- **A new package resource passes the spec, description and layout checks before its first commit.**
  `npm run check:spec-coverage` and `node tools/check-descriptions.mjs` run before the first
  commit of a new skill, rule or pattern, not only at the push gate: a red found at review costs a
  second commit and a second review round. After the layout two more are asked:
  `node tools/check-format-ignore.mjs` — the laid-out file hides from the formatter — and
  `node tools/push-inputs.mjs verify` — the table of reads knows what the new check reads. A new
  hook is executable: the suite of the resources asks the right to run.
- **A shell block of a command or a pattern is run by its scenario in bash and in zsh.** The block is
  written in one shell and runs in the session's one: a comparison inside `[ … ]` and a pattern that
  matches nothing differ there. The scenario cuts the block out of the text and runs it whole.
- **A replay whose judge did not run leaves the hook text unmeasured.** `judge-replay.mjs` stops on
  the first call with no verdict, prints the answer and ends with the code 2: an expired sign-in is
  no divergence. Readers who judge the records blind instead are named in the record as readers.
- **A guard over shell commands names the harmless parts, not the writing ones.** The list of writing
  forms was passed by usual spellings in both review rounds; a short list of the parts known to write
  nothing errs towards a refusal instead.
- **A guard that reads a flag from a command line scans it with quotes, and is tested on every form
  the texts that order the call prescribe, the tree's own included.** A regular expression of the docs guard over the
  line read `-F` inside a `-m` body, inside `-am`, inside `-m"…"` and after an escaped quote, and
  fell in both review rounds of one task. Such a scan blanks quoted spans keeping their offsets and
  reads the first `commit` call. The forms are taken from every text that orders the call, the
  package's and the tree's: the tree's delivery loop orders `git -c … commit -F`, and the guard did
  not judge it at all; `-C <dir>` moves the judged copy, and `-- <paths>` narrows what is judged.
- **Nothing builds the package while the push set runs.** The set calls `pnpm run agent-kit:check`,
  and its build begins by removing `dist/agent-kit`. A role or a second session that builds the
  package in the same minute — the metrics report of the pattern `task-flow-cycle` builds it too —
  leaves the set reading half an output, and the set falls on a layout nobody broke. Roles run
  before the set or after it, not beside it.
- **A guard's release is tested on the forms that must not release it, not only on the one that
  must.** A release checked on its happy form passes whatever resembles it. The owner's word:
  «Позже», «Пока ничего» and an answer about something else passed as consent, and the release of
  task creation after the end of an epic went out so and was narrowed by the next commit. A line in
  a message: a flag written inside the message body lifted the docs guard, the item above. A path
  in the decisions: a footprint directory row with a trailing slash was lifted by any decisions
  line. A file: a stale fallback left by earlier runs outranked a newer section. The scenarios of a
  release carry the releasing form, a refusal or an unrelated value, the same token where it does
  not count, and a leftover of an earlier run.
- **A check that reads an optional command of the tree puts every row that reads it into a tree without
  that command.** The package lands in trees that lack the coupling count or the scenario list. Whether
  the command is there is asked once, where it is called, and every row takes the answer from there
  rather than testing the command itself; the suite runs each such row in a tree without the command. A
  fix that narrows one row by this answer searches the symbol of the answer for its other readers in the
  same commit: one fix narrowed a row, its neighbour read the same count, and only the check of the fix
  found it.
- **A change of what a text orders is searched across the package by meaning, not by its old
  words.** One rule speaks from several resources: host variants and numbered parts, cold parts,
  the refusal text of a guard, the samples in the scenarios. The samples of «Оставшийся шаг» were
  rewritten by a search for «Можно вливать», and step 10 of two host checklists still said «шагов
  не осталось», the delivery guard's refusal still spoke of the merge: the review found them, not
  the search. Before the edit the list of resources is built from the subject — every text that
  says what the section holds, by its heading and its synonyms — and every hit is read.
- **The hooks of a session run the engine of the copy the session started in.** A branch that
  changes the engine is judged by the old code until a session starts in a copy that holds the new
  one: the live check of such a branch runs the engine of the branch by its own command, not through a
  hook, and names which code measured it. The signs: the state line the new engine allows is refused,
  and a write the old engine does not know is refused as a shell write.
