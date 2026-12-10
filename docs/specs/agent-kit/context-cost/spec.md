# The cost of context is counted by a command

**Status:** in force · **Revision:** 10 December 2026 · **Scenario prefix:** `SC-AK`
**Depends on:** none
**Laws:** `verifiability`, `project-documentation`
**Procedures:** none

## Why

A session pays for the rules layer with its window, and the tree counts that payment by nothing. The
length check judges the lines of one file, the observations digest judges loads and refusals. How
much what the session gets whole weighs — the descriptions of all the rules, the glossary, the flow
map — no command counts.

Hence the trouble: the claim "it got lighter" is backed by nothing. The former epic about the cost
of the entry measured by eye and closed with a line saying the layer got heavier; that was seen only
at the end.

## Terminology

- **The cost of the entry** — the weight of what a session gets from the tree before its first edit,
  in four parts: `CLAUDE.md` of the root, the list of rules and commands as `skillOverrides` shows it,
  the descriptions of the roles with their tools, and the answer of the start hooks.
- **The weight of a rule** — the weight of one rule together with its companion, exactly in the
  shape the session gets it in when it loads.
- **The weight of the layer** — all the laws, rules and patterns at once. No session loads it; the
  number is needed to see the growth.

### What it is called in the interface

Not applicable: the command has no screen, it answers with the output of the launch line.

## Rules

- **The cost is measured by what is counted on the spot: characters and bytes.** An exact count
  lives at the model and costs money; the work does not demand it, and a number one has to pay for
  will not be taken before every edit — that is, it will not be used at all.
- **What it is counted by stands next to the numbers.** What is taken otherwise is not comparable
  with this, and a substituted count would look like a gain.
- **The command names three numbers: the cost of the entry, the weight of the named rule and the
  weight of the layer.** One number out of three answers no question at all: the entry speaks of the
  start, the weight of a rule of the work, the weight of the layer of the growth.
- **The number is taken from what the session gets, not from the file on the disk.** The
  descriptions are taken by the same field the agent sees them by; the glossary and the flow map by
  the output of the hooks themselves. The session never gets a file whole, and its weight would name
  the wrong cost.
- **The entry is counted whole and by its parts.** A part left out makes the number lower than what
  the session gets, and a cut then aims at the part already counted: the former count saw neither
  `CLAUDE.md`, nor five of the eight start hooks, nor the roles and the commands.
- **The list of rules and commands follows `skillOverrides` of both settings, the local one winning
  by each key.** A name with no value, `on` or a value the host does not know costs the name and the
  description; `name-only` costs the name; `user-invocable-only` and `off` cost nothing.
- **The start is counted as the host runs it on a new session.** Only the hooks that declare their
  place and a ceiling above zero by `# rt-start:` and whose `SessionStart` matcher is empty or matches
  `startup` run, in the order of their places, with the input of a new session and the `env` of both
  settings. A JSON object is unwrapped to its `additionalContext`, any other answer is taken as plain
  text, and the parts are joined by an empty line, as the dispatcher reads and joins them. A hook that
  fails is named in a refusal: counted as empty, it would lower the number silently. The handover of the
  progress stays out by the definition of the entry, a session without a handover file: while the
  section stands, a new session on the task branch gets up to the handover ceiling more.
- **Characters and bytes are both printed.** In characters the writing systems are equal, in bytes
  they are not: a letter outside Latin has twice as many bytes. One number out of the two hides half
  the picture.
- **The command writes nothing and goes to no network.** It answers a question, it does not edit the
  tree, and it will work for whoever has no network at all. The sending of the day lines reads the
  number by itself. A start hook with a ceiling of zero puts nothing into the context and is not run;
  every other one runs with `RT_KIT_TEST=1`, which stops a sending before its mark.
- **The output is machine-readable on demand.** By this the numbers are put into an epic plan and
  into the review of closed work without being retyped by hand. The parts of the entry stand in it
  next to its total, and the line «вес входа» of the metrics names the same total.
- **An entry over the limit stops the push.** A step of the push set takes the count of the package the
  set has built. It names the entry, the limit and the parts that grew over the numbers written beside the
  limit; where none did, it names all of them. An entry equal to the limit passes.
- **The limit lies in a file, and never above 8000 characters.** The number is the owner's. A file that is
  absent, is not JSON or holds another limit turns the step red, as raising the limit would lift it in silence.
- **An entry that is not counted stops the push too.** The package is not built, the command refused, or its
  answer holds no number: the step says which.
- **A day without a counted entry sends no number of it.** A zero would read as a perfect entry.

## What is out of scope

- **The command cuts nothing.** It counts; the text is edited by the work that goes after it.
- **The command judges nothing and refuses nothing.** It has no threshold: the owner of a tree assigns the
  number, and the check of this tree, `tools/check-entry.mjs`, holds it.
- **Domain specs are not counted.** They are not loaded into a session whole, and their weight says
  nothing.
- **This command answers no question about writing systems.** In characters the alphabets are equal,
  and its output gives no way to say whether the same thought is cheaper in another language. The
  question is closed in the epic plan separately, not postponed.

## Contract

A command of the rules package: `agent-kit cost`. The arguments:

- `--rule <name>` — which rule to weigh; without the argument the heaviest one is taken.
- `--json` — machine-readable output instead of a table.
- `--root <path>` — the root of the tree; the current directory by default.

The tree calls it by a script of its own on a par with the layout and its audit.

The check of this tree: `node tools/check-entry.mjs`, the limit and the parts in `tools/entry-threshold.json`.
It ends with the code 0 or 1. A part accepted as grown is written into that file by hand.

### Refusal codes

Not applicable: the command has no named codes — it answers with the exit code of the process and
with lines.

| What happened                               | Code | What it says                             |
| ------------------------------------------- | ---- | ---------------------------------------- |
| Counted                                     | 0    | three weights and what they are taken by |
| The named rule is not in the tree           | 1    | names that name and counts nothing       |
| The rules layer is not laid out in the tree | 1    | says there is no layout                  |
| A setting is not JSON                       | 1    | names the setting                        |
| A declared start hook failed                | 1    | names the hooks that failed              |
| No declared start hook answered             | 1    | names how many were run                  |

## Data

The command keeps no data of its own. It reads the laws, rules and patterns laid out in the tree,
the description field of the rules, the commands and the roles, `CLAUDE.md` of the root, the two
settings of the agent and the output of the session-start hooks. It writes nothing.

## Screens and states

There are no screens. There are three states of the output: counted; the named rule is absent; the
layer is not laid out. The last two differ by their text and both give a non-zero code.

## Cross-cutting requirements

### Locales

Not applicable: the output of the command goes in the language of the tree and is not shown to a
person in an interface.

### SEO

Not applicable: nothing is given outward.

### Mobile layout

Not applicable: there is no screen.

### Several objects

Not applicable: the command counts one tree — the one from whose root it was called.

## Decisions

- **The command lives in the rules package, not in the tree.** By the boundary sign: the consumer
  has what it judges — the laid-out layer — and there is somebody there to call it. Rejected: keeping
  it as a script of the tree — then every tree that installed the package would write it anew.
- **Characters and bytes are counted, not tokens.** The owner's decision: an exact count is asked
  money for, and they will not pay for it. Rejected twice. The count at the model is exact but paid,
  and a command demanding money at every call is never called. A third-party offline token counter is
  free but understates the number for this model, and understates it the further the text is from
  Latin: it would look exact and would lie exactly where it matters most.
- **Three numbers instead of one.** Rejected: one summary number — by it there is no seeing what
  exactly grew, and work to bring it down goes at random.
- **The numbers are taken from what the session gets.** Rejected: counting whole files — it is
  simpler, but the session gets a rule description as a field, not as a file, and the difference
  between these numbers is larger than the very saving the epic looks for.
- **The command has no threshold.** Rejected: making it a gate check — before the first measurement
  there is nothing to assign a threshold from, and one assigned at random turns the whole tree red.
- **A part that grew is told by the numbers beside the limit.** Rejected: the count of the main branch — every
  set would build a second tree.
- **The start is repeated without the dispatcher.** Former question `Q-3`. Rejected: running the
  dispatcher — it answers only an input that carries `source` and sends the metrics at the start, so
  a count would go to the network and loop through the sending. Rejected too: a list of hook names —
  it had drifted from the hooks by five names. The hooks are chosen by the same parses that lay out
  the dispatcher and check the start ceilings.

## Open questions

- **Q-2. What counts as "the heaviest" without the argument `--rule`.** Today it is the rule with
  the largest file. The second option: the one loaded more often than the rest by the observations
  digest. It is settled when the digest has accumulated enough days.

## History of changes

- 2026-12-10 — an entry over the limit of a file stops the push (RT-4155, epic RT-4152).

- 2026-12-09 — the cost of the entry counts `CLAUDE.md`, the list by `skillOverrides`, the roles, the
  commands and every start hook as the host runs it; `Q-3` is closed (RT-4115, epic RT-4054).

- 2026-12-06 — the start hooks print their parts within ceilings; whether the cost of the entry
  counts all of them is left open as `Q-3` (RT-3965).

- 2026-11-08 — the sending of the day lines reads the cost of the entry, and the command stays
  away from the network.
- 2026-08-25 — the agreement was created. Task RT-1126, epic RT-1125.
- 2026-08-25 — the token count was replaced by a count of characters and bytes: the owner's decision
  about money. The question about writing systems was taken out of this agreement and closed in the
  epic plan.
