# The code against the decision of the plan

**Status:** in force · **Revision:** 2026-11-25 · **Scenario prefix:** `SC-AK`
**Depends on:** `docs/specs/agent-kit/turn-guards/flow-script/`
**Laws:** `work-conduct`, `code-structure`
**Procedures:** none

## Why

Exit 8 saw whether a path of the footprint was touched and did not see how the code was built. A
plan names its modules, its suites, its budget and its links in the section of the decision, and a
branch could end its stages with a symbol gone, a file nobody named or links past the plan. The
refusal named no reason. A footprint path with `*` was compared letter by letter, and such a state
never closed. Now the state `этапы-кончились` holds while the code of the head differs from the
decision, and the refusal names every mismatch.

## Terminology

- **A decision** — the section «Решение» («Decision») of a plan, a table of parts or the line
  «Решения нет» («No decision») with its reason.
- **A mismatch** — a line about what the decision promised and the code of the head does not hold:
  a place, a suite, a new file, a budget, a refusal of the coupling command, a decrease of links.
- **A lift** — an item of the decisions of the progress, or of the text of an own commit once the
  folder is taken apart, that names the path, the place or the symbol of a mismatch as the subject of the line, the word «превышение» or «отказ от»
  («overrun», «waived») and a reason of two words at least.
- **An own commit** — a commit of the branch on its first-parent line that is no merge; what a merge
  brought is no edit of the branch.

### What it is called in the interface

There is no interface: the engine prints a mismatch as a line `not held: <text>` of `measure` and as
an item of the refusal at the end of a turn.

## Rules

- **Exit 8 holds while the code of the head differs from the decision of the plan text.** The plan text is plan.md of
  the newest commit that added or changed it; an edit of it takes the approval off, so the approved text is judged.
- **A place of the modules or the patterns is declared in a file its path names, and a place written to be removed is declared in none.** A comment, an import and a call declare nothing. A short path names the files of the tree that end with it and are no laid-out copy. A place after «отброшено» is not promised; «переезжает в» judges the target.
- **A suite of an input row stands, carries a scenario number of its row and was touched by the branch or carried the number before.**
- **A new file of code is named by the modules or by an exact path of the footprint; a suite, a laid-out copy and a text are free.**
- **«No decision» holds no new file of code, a new suite among them, and no new function, class or export in an old file, a suite among them.**
- **A budget of lines, of new code files and of new dependencies is not exceeded; new files and dependencies a merge brought are not counted, and lines a merge brought are lifted.**
- **The refusal of the coupling command is a mismatch, and so is a promised decrease of outgoing links the module did not reach.** The command runs against the plan, or against the tip the newest merge after the plan brought when that tip lacks the plan and differs from what stood before the plan in no file of code. A touched module whose numbers did not change is counted by the command one by one, and a module the command does not read is not judged; a count that did not answer makes the whole answer none.
- **The answer of the coupling command is kept by the head, the branch, the base, the modules and the unsaved edits, and a command that did not answer is asked again.**
- **A lift names the path of a mismatch or the place of a place mismatch, whole or by its tail, or the symbol of a place as the subject of the line with no other path there.** The subject is what stands before the first dash or colon; of `Class.method` the last part lifts too. A line with outgoing numbers lifts only a mismatch of links, and any other line only the rest. A lift of a budget leaves a place and a decrease of the same file standing. A refusal of the coupling command is lifted only as the command itself lifts it.
- **What was not read is not judged: a plan without a decision, a binary file, a command that did not answer.**
- **A footprint path with a mask is touched by a file the mask unfolds to: one star holds no slash, two stars hold any.**
- **A footprint path the code turned out not to need is lifted by the line that lifts a mismatch of the decision.** The line names the path whole or by its tail, a folder with its closing slash, says «отказ от», «waived», «превышение» or «overrun» and gives a reason of two words; it stands among the decisions of the progress or, once the folder is taken apart, in a commit of the branch. Without a reason it lifts nothing.
- **The measured state and the refusal at the end of a turn name every mismatch, one line each, and how to lift it.**

## What is out of scope

The quality of the decision, its dependencies and its boundaries in words: a role reads them. The
count of links: the coupling command makes it, and its own lines of overrun stay its own. A decrease
of a folder and the incoming links: the command prints neither. A symbol that stood before the plan
and was not edited matches without an edit. A budget «плюс N» is the difference of lengths, so an
equal number of removed and added lines goes unseen. The form of the plan: the subdomain one level
up and the check that writes the plan hold it.

## Contract

The measurer `measure.design` of the description has two capabilities: `held` — the list is empty,
`gaps` — the list of mismatches. It reads its ports `source.git`, `source.design` and
`source.coupling`. The engine reads `gaps` of an unmet exit and prints them.

- `measure`: a line `not held: <mismatch>` per mismatch under the state line.
- the refusal at the end of a turn: «The code does not hold what the decision of the plan
  promised:», a line `- <mismatch>` each, and the way to lift one.

### Refusal codes

Not applicable: a mismatch holds a state, it is no refusal of a call.

## Data

The plan text, plan.md of the newest commit that added or changed it, the files of the head, the own commits after the plan with
their texts, the progress at its last version, and the answer of `check-coupling.mjs --base=<revision>`
kept in `<common directory of git>/rt-kit/coupling`.

## Screens and states

There are no screens.

## Cross-cutting requirements

### Locales

The lines are in English: they are read by the executor and by checks, not by the owner.

### SEO

Not applicable.

### Mobile layout

Not applicable.

### Several objects

Not applicable: one branch is measured at a time.

## Decisions

- **What is new is counted by own commits: what a commit has and its parent did not.** A merge of
  the base brings functions and dependencies into the same files.
- **The coupling command runs against the tip the newest merge after the plan brought.** Against
  the plan it called a cycle of the merged main branch new, and a new cycle is not lifted. A tip
  without the code that stood before the plan would judge the lower task of a stack by this plan,
  and a tip that holds the plan is the branch itself on the server: both leave the plan as the base.
  A commit of the grill before the plan touches no code and keeps the merged tip as the base.
- **A touched module the command did not print is counted by its module mode.** The command prints
  only the modules whose numbers changed, so a module left as it was looked unread, and an edit of a
  comment let a decrease not reached through.
- **A symbol lifts as the subject of its line: before the first dash or colon, with no other path
  there.** A common name such as `open` or `main` stood in lines about other files and lifted a
  place in silence. Backticks are not asked: the owner's words name a path or a symbol, nothing more.
- **A lift takes the tail of a path.** The budget of a plan writes the full path, and the progress
  writes a short one.
- **A lift of a path does not lift a place, and a line without numbers does not lift links.** A live
  check showed a lift of the budget of a file dropping a removed symbol of it in silence.
- **A refusal of the coupling command is not lifted here.** The command lifts growth by a line with
  its numbers itself; a lift here would close the state while the push still refuses.
- **The reading of the decision reaches the measurer through a port.** A measurer imports nothing
  outside its directory, and a second definition of a suite would part from the first.

## Open questions

None.

## History of changes

- 2026-11-25 — the subdomain was started: exit 8 compares the code of the head with the decision of
  the plan, and a footprint path with a mask is unfolded.
