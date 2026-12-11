# Binding — the cost of context

A statement of the spec and the place where it is carried out. The link goes by the text of the
statement: a removed statement is removed together with its line.

- **The cost is measured by what is counted on the spot: characters and bytes.** — `projects/agent-kit/src/lib/cost.ts:weigh`
- **What it is counted by stands next to the numbers.** — `projects/agent-kit/src/lib/cost.ts:COUNTED_BY`
- **The command names three numbers: the cost of the entry, the weight of the named rule and the weight of the layer.** — `projects/agent-kit/src/lib/cost.ts:costOf`
- **The number is taken from what the session gets, not from the file on the disk.** — `projects/agent-kit/src/lib/cost.ts:entryParts`
- **The entry is counted whole and by its parts.** — `projects/agent-kit/src/lib/cost.ts:entryTexts`
- **The list of rules and commands follows `skillOverrides` of both settings, the local one winning by each key.** — `projects/agent-kit/src/lib/cost.ts:listedRule`
- **The start is counted as the host runs it on a new session.** — `projects/agent-kit/src/lib/entry-start.ts:startOutput`
- **Characters and bytes are both printed.** — `projects/agent-kit/src/lib/cost.ts:weigh`
- **The command writes nothing and goes to no network.** — `projects/agent-kit/src/lib/cost.ts:costOf`
- **The output is machine-readable on demand.** — `projects/agent-kit/src/lib/cost.ts:costLines`
- **An entry over the limit stops the push.** — `tools/check-entry.mjs:main` — the parts are named by `judge`; the step stands in `.claude/rt-kit/project.sh:rt_push_checks`
- **The limit lies in a file, and never above 8000 characters.** — `tools/check-entry.mjs:threshold` — the ceiling is `OWNER_LIMIT`
- **An entry that is not counted stops the push too.** — `tools/check-entry.mjs:entry`
- **A day without a counted entry sends no number of it.** — `projects/agent-kit/src/lib/metric-lines.ts:add` — a zero is not added to the line

A scenario is tied to its test by `scenarios.md` next to it: there each of them carries a coverage
line.
