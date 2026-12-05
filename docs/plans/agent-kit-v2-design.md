# Rules package v2: designed from the causes of the owner's interventions

**Status:** draft for the owner. «Release of v2» is the owner's decision of 4 December, its frozen
line set on 5 December; nothing else here is accepted yet.

## Mission kept

From `docs/product/missions.md`, accepted 6 November 2026: a person says what they want and gets a
working result that matches their words, without watching over the agent, at any size of project;
a mistake corrected once does not come back in any of their projects. v2 changes the means, not
this mission and not the laws' content.

Every change below is judged by one question: does it take a turn of the owner's attention away,
without letting a wrong result through? A mechanism that serves neither side does not enter v2,
however sound it is as engineering. "At any size of project" cuts the same way: whatever a small
tree cannot carry is not part of the package.

## What the evidence says

Source: every owner message in the top-level sessions of this tree since 10 November 2026 —
30 sessions, 734 records (382 typed messages, 244 answers to a question or a refused call,
108 Esc). The records were split into four parts, and each part was labelled by a model agent
in one session, with one cause per record and a flag "the harness took part": a guard, a gate, a
check, a forced menu or a rule text is visible in the episode. Nobody audited the labels and
the agreement between two runs was not measured; the table is a direction, not a measurement.

189 records were not the owner speaking (compaction summaries, tool output, resumes after a quit).
Of the remaining 545, 44 start new work and 178 are answers to a question. The other 323 are
interventions:

| Cause | Records | Harness took part |
| --- | ---: | ---: |
| Harness friction: a guard, gate or check in the way | 80 | 80 |
| Owner asks what is going on | 47 | 12 |
| Agent idle, waiting or stopped early | 38 | 29 |
| A question the agent should not have asked | 30 | 28 |
| Goal misread | 26 | 22 |
| Owner reworks the harness itself | 21 | 21 |
| Wrong result | 21 | 16 |
| Unasked action | 18 | 12 |
| Explicit instruction broken | 18 | 17 |
| Loop on one refusal | 12 | 12 |
| Reply the owner cannot read | 10 | 7 |
| False claim | 2 | 1 |

The harness took part in 257 of 323 interventions (80%). Of the 178 answers, about 100 are
approvals of a plan, a mockup or a showcase, often of something that had not changed.

Caveat: three sessions give 296 of the 501 records that are neither noise nor new work, and two of them were
reworking the harness. The share of harness friction is therefore higher here than in ordinary
work. The direction holds in each of the four parts.

### Baseline, step 0

Measured from 10 November to the cut-off of 3 December 2026 inclusive, by one command. It reads the
session records of the owner's machine, which live outside the tree: it gives these numbers again
only there and only while the records stand, and one record was already deleted after the first hand
count. The numbers below are therefore the baseline as printed on 4 December, and the frozen labels
keep the labelled half of it:

```bash
pnpm run -s owner:pr -- --since 2026-11-10 --until 2026-12-03 --labels docs/plans/agent-kit-v2-baseline-labels.tsv
```

A session counts as reworking the harness when at least 30% of its file edits land in `.claude/`,
the laws, `tools/`, the rules package or its specs; task folders and plans count for neither side.
A merged PR goes to one session: the last one that worked on a branch carrying its task key before
the merge.

| Sessions | Count | Merged PRs | Interventions / PR | Wrong results / PR | Esc / PR | Same subject approved again / PR |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Product work | 2 | 16 | 2.06 | 0.44 | 0.44 | 0.75 |
| Reworking the harness | 9 | 47 | 4.94 | 0.91 | 1.11 | 0.26 |

Interventions and wrong results (wrong result, broken instruction, unasked action, false claim)
come from the frozen labels of `docs/plans/agent-kit-v2-baseline-labels.tsv`: 734 owner records
labelled by a model once and not labelled again. An order to work on the harness itself is no
intervention. The command reads the labels back; labelling new records by a model stays outside
it, and `--extract` writes the records to label into a file outside the tree. Esc and repeated
approvals are counted by rule. "Approved again" is a heuristic: a chosen answer that approves a task
key already approved in the session.

The baseline for the target pair is the product row: **2.06 interventions and 0.44 wrong results
per merged PR**. The product sample is small (2 sessions, 16 PRs): one session more or less moves
the row by tens of percent, so a comparison with it names its own sample and reads the harness row
beside it. Most of the owner's time in the period went to reworking the harness itself, which is a
finding of its own. 260 PRs were merged
in the period; 70 of them are tied to a session of these records, the others are not measured. The
first hand count of the same day gave 2.3 and 0.48; the step from it to these numbers is the cut-off,
the wider harness prefixes, one PR per session and the order of work not counted.

### Three causes

1. **The harness does not see the owner's decisions or its own scope.** A stop, a cancel or
   "nothing, stop" in a menu leaves the obligation alive, and the Stop check drives the agent on
   or forces a menu. An approval sent while the agent works is a queued message, and the
   transcript reader does not see it; a typed approval is refused when only a button counts, and
   the reverse. Approvals vanish after compaction. Guards read the main checkout's profile from a
   worktree, demand plan steps of a task another session owns, and share one refusal counter
   across every session of the repository. Result: loops, repeated questions, the owner retyping
   the same words.
2. **Approval is used as the check.** The plan goes to the owner after every role review, again
   after `plan-red`, again after a rebuilt commit; a mockup match was typed by the agent on both
   sides and reported as verified; the critic roles ran seven rounds, each growing the plan. A step
   check can be replaced only by an owner quote. The owner spends turns stamping, and the
   quality problems the gate is meant to catch (a plan not measured against the code, a task sized
   from a text row) still pass.
3. **Long work is silent.** The push set takes 10 to 45 minutes and says nothing; the agent waits
   for a suite, a board export or machine load without a word; after a stop it waits for a word
   that never comes. The owner asks "what is happening", then stops it.

### Why patching did not help

Each cause already had its own epic: the executor must not stop (September), the owner decides by
button, the owner's stop holds, fewer owner touches, delivery speed, hooks limit and silence. Each
added a guard or a rule. The guard that keeps the agent from stopping is the one that later ignored
the owner's stop; the guard that kept the owner's stop then had to tell a stop from a question.
The package now carries 107 hooks, 95 checks, 118 skills and two model judges, and every fix
interacts with the rest. v2 is therefore defined by what it removes as much as by what it adds.

## Design

### D1. One ledger of the owner's decisions

A single writer turns everything the owner does into a record: a typed message, a menu answer, a
refused call, Esc, a queued message. Each record carries the session, the worktree, the task and a
kind: `go`, `stop`, `cancel`, `approve <subject>`, `reject <subject>`, `answer`. Every guard reads
the ledger and nothing else to learn what the owner decided.

The harness has no event for Esc, and a queued message or a menu answer is visible only in the
transcript. So the ledger is fed by adapters, one of which reads the transcript; what goes is the
transcript reading scattered across guards, not the reading itself. Records are appended per
session; a reader that cannot read the ledger lets the call through.

- `stop` and `cancel` close every obligation they name, at once and for this session only. No guard
  may hold a turn after them; the next `go` reopens.
- An approval binds to the subject's content hash, not to a commit or a moment. An unchanged plan
  is never asked again; compaction loses nothing.

### D2. Each piece of state has the owner it lives with

Three scopes, by how long the state lives:

- **the tree** — the profile, the settings and which of the two packages is laid out, committed and
  shared;
- **the task** — the plan, the epic, the phase and the approvals of the task's subjects; it lives
  with the branch and survives a new session;
- **the session** — counters, refusals and the ledger records of this conversation.

No guard reads, from the main checkout, state that belongs to another task or another session.
Tests write to their own directory, never to the live observations.

### D3. Guards only for harm that cannot be undone

A guard stays only if it prevents a loss the owner could not reverse: pushing to main, deleting
history, a secret in a commit, a migration on shared data, a cross-project name. Everything that
guards *behaviour* (do not stop, ask first, load the rule, plan before code, the turn tail) becomes
a measurement, not a refusal: it is recorded and shows in the metrics of D7.

Which behaviour guards go is decided from what is already recorded: the refusals in the
observations (without the test noise) and what followed each of them in the session records. A
guard whose refusals ended in a fixed call or a decision of the owner earns a place in the
measurement as a warning; the others go. No new trial period is run: the history exists.

Every remaining guard obeys three limits:

- it holds the call and does not retry: on a refusal it tells the owner once, in plain words, what
  it stopped and why, and releases the turn. The owner decides in the next message; no menu is
  forced. Repeating the same refusal is the loop the evidence shows, so a second identical refusal
  in a row ends the turn the same way;
- it is lifted by an approval record in the ledger that names the guard's subject, not by a word
  searched in the text;
- it never forces a question.

Every remaining guard also:

- is tested both ways: it refuses what it must and lets an unrelated call through; whether it
  passes or refuses when it fails itself is declared, not discovered;
- judges deterministically. A model judge in a gate gives no repeatable verdict, so the judges on
  the question and on the turn exit leave the gates; what they looked at becomes a record for D7;
- is bypassed only by a waiver in the ledger that names the guard, the owner and an expiry date. A
  reason written into a command lives forever and has no address; a waiver expires.

### D4. Evidence instead of approval

The owner approves the outcome, not the intermediate steps. On a light task no approval is asked:
the agent shows the result live and opens the PR. On a risky task one approval of the plan, bound
by the hash of the plan file. Risk is set by the paths the task touches, not by the agent's opinion:
the schema and migrations, deploy, secrets, access, public contracts and the rules package are
always risky; the agent may raise the class, never lower it; reviews by roles run
before it, once, with a cap on rounds and on plan size. A match, a measurement or a test result
counts only when a tool produced both sides; a number the agent typed is not evidence.

### D5. Long work speaks

The steps known to be long — the push set, builds, the end-to-end suite, the pipeline — run in
the background, and the step itself prints its progress: what runs, how far, what is next. The
status comes from the script, not from the agent's discipline, so it needs no guard. The push set
splits into a fast local part with a time budget and the rest in the pipeline; over the budget it
reports and goes on, it does not fall silent. Waiting on anything else, the agent says what it
waits on and until when.

### D6. Fewer and shorter texts at the entry

The entry carries the ledger state, the task state and the few rules the current files need.
Everything else loads on demand. Each rule has a size budget and pays rent: a rule, a guard or a
check that showed no use over a set number of sessions — never loaded, never cited by a
measurement in D7, its refusals always overridden — is removed. Removal is part of the system, not
a cleanup project. A rule or a check is removed only when both signals agree: it was never loaded
or cited, and nothing in the code is bound to it. A guard of D3 is never removed by this count:
that it never fired is what it is for. Removal happens in v2 only; the frozen package changes
by critical fixes alone.

### D7. The loop that measures

The labelling used for this document becomes a repeatable command: it extracts the owner's records,
filters the noise, labels the cause and reports per week the interventions per task and the share
where the harness took part — and next to them the counter-measures: wrong results, broken
instructions, unasked actions and reverted work. Fewer interventions bought by a silent agent is
not progress, so the target is a pair: interventions per merged PR go down, wrong results do not
go up. What can be counted by rule is counted by rule (Esc, the same subject approved twice,
guard refusals in a row); the model labels only the rest, two runs are compared by machine, and the
owner audits a sample only when the two runs disagree. Each guard is scored by what followed its refusals: the agent fixed
the call, the owner overrode it, or the owner had to step in; a guard the owner mostly overrides
or a waiver taken again and again marks a rule that gets in the way of work. A change to the package is judged by that number on the next weeks of
work, not by the number of rules it adds: each step ships as a trial release of v2 laid out in this
tree and is compared with «Baseline, step 0». The owner sets the target.

## Release of v2

v2 ships as a separate package, `@rt-tools/agent-kit-v2` in projects/agent-kit-v2, the way the
second component kit stood beside the first; it is not a new major of the same package. The current
`@rt-tools/agent-kit` is frozen on the line it stands on when work on v2 begins — 0.45.x as of
5 December — and takes critical fixes only; 0.45.0 and 0.45.1 stay. A fix made in v2 is not carried
back to the frozen line unless it is critical, so a tree on the frozen line keeps its old misses.

Why:

- the two logics are compared side by side: the frozen line stays as one side and the way back, and
  each step of v2 is the other side, a trial release of its own;
- a consuming tree can roll back by changing one dependency, not by reverting a release.

Both packages lay out into the same paths — laws, rules, hooks, checks, agents, templates — so a tree
carries one of them at a time. v2 brings one switch command for both directions: into v2 it removes
the layout of the frozen package and lays out v2; back it removes the layout of v2 and lays out the
frozen package. Both ways it keeps the tree's overrides and settings. The switch is the first item of
the order of work after the baseline.

Each step of v2 is measured in this tree on a trial release, by `owner:pr` and against «Baseline,
step 0», which was taken on 10 November – 3 December, before the frozen line came out. D1–D7
describe v2 only. Consuming trees switch whole, never rule by rule: a tree that mixed the two would
be measured by neither.

## Order of work

Each step lands on its own and is measured before the next.

0. The baseline: the extraction and labelling of this document kept as a command, run once on the
   sessions that did product work, with the sessions that reworked the harness set apart. Nothing
   more of D7 is built before step 2 lands.
1. The v2 package beside the frozen one and the switch command for both directions: it removes the
   layout of the other package and lays out its own. v2 starts as a copy of the frozen line, so no
   guard is lost on the first switch. Every later step ships as a trial release of v2.
2. D1 and D2: the ledger and the per-session state. Most loops and repeated questions depend on
   them, and every later step reads them.
3. D3: guards cut to the irreversible set with the three limits; behaviour guards become records.
4. D5: background work with status, the push set split.
5. D4: approvals reduced to the outcome and one plan approval on risk.
6. D6 and D7: the entry trimmed by measurement, the weekly report.

## Deferred

Proposed for the knowledge layer and not taken now, because none of them lowers the interventions
measured above: stable identifiers for the articles of laws and rules, a build that compiles the
laid-out files and settings from typed sources, a three-way merge of the tree's additions, detectors
of contradictions over a vocabulary of subjects and techniques, versions per article. They come back
if, after step 6, the weekly report shows the texts of the rules as a leading cause.

Proposed in a review of this draft and not taken, because each delays the relief or spends the
owner's attention on the harness:

- a period in which the ledger and the old transcript readers run side by side — it keeps the
  friction for weeks while measuring the change, and the readers fail-open anyway;
- a trial of two weeks per behaviour guard without refusals — the refusals and their outcomes are
  already recorded;
- a weekly audit of labels by the owner — it is supervision of the agent by another name;
- a list of rules the owner protects from removal — D3 keeps the guards against irreversible harm,
  and a text that nothing binds and nobody loads protects nothing;
- a table "event → source → field" for each kind of the owner's action as part of this design — it
  belongs to the plan of step 2, where it is the first thing written.

## Open questions for the owner

- The risk classes that still need a plan approval in D4.
- Whether the role reviews stay, and with which cap on rounds.
- The target pair of D7 after step 3.
