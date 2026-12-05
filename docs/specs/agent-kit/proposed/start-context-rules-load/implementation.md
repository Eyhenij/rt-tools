# The binding — the start rules arrive first

Not bound yet: the agreement is written before the code. The resources the plan is expected to
change are named so the bindings land next to the articles at the merge. The places are a guess until
the code exists.

- **The compaction instructions** — `projects/agent-kit/assets/hooks/handoff-write.sh`; plain text on
  that event in `projects/agent-kit/assets/hooks/answers.sh`.
- **The order line** — a new start hook in `projects/agent-kit/assets/hooks/` with the first place.
- **The declared places, the byte sort and the objects** — `projects/agent-kit/assets/hooks/dispatch.sh`
  and `projects/agent-kit/assets/hooks/answers.sh`.
- **The ceilings of the start parts** — `projects/agent-kit/assets/hooks/turn-entry-load.sh`,
  `projects/agent-kit/assets/hooks/task-context-load.sh`, `projects/agent-kit/assets/hooks/glossary-load.sh`,
  `projects/agent-kit/assets/hooks/constitution-index.sh`, `projects/agent-kit/assets/hooks/main-run-context.sh`,
  `projects/agent-kit/assets/hooks/skill-gate-rearm.sh` and `projects/agent-kit/assets/hooks/metric-send-start.sh`.
- **The cost of the entry** — `projects/agent-kit/src/lib/cost.ts:ENTRY_HOOKS`.
- **The start requirement** — `projects/agent-kit/assets/hooks/skill-gate.sh` and its re-arming
  `projects/agent-kit/assets/hooks/skill-gate-rearm.sh`.
- **The shared take-down list** — today inline in `projects/agent-kit/assets/hooks/owner-stop-call-guard.sh`;
  the plan moves it into a function of `projects/agent-kit/assets/hooks/facts.sh`.
- **The reason `start`** — `projects/agent-kit/assets/checks/record-count.mjs:GATE_REASONS`.
- **The main branch** — the chain is inline in `projects/agent-kit/assets/hooks/git-guard-main.sh`
  today. The plan moves it into one function next to `rt_fact_default_branch` in
  `projects/agent-kit/assets/hooks/facts.sh`.
- **The guard of a session from a handover** — `projects/agent-kit/assets/hooks/handoff-entry-guard.sh`.
- **The tree's own line and the declared source** — the root `CLAUDE.md` of this tree and the `env`
  section of `.claude/settings.json`.

- **Scenario** — Test
- **`SC-AK-2331` to `SC-AK-2334`** — `projects/agent-kit/tests/handoff-write.test.sh`
- **`SC-AK-2385`** — `projects/agent-kit/tests/dispatch.test.sh`
- **`SC-AK-2335` to `SC-AK-2339`, `SC-AK-2342`, `SC-AK-2380` to `SC-AK-2382`** — `projects/agent-kit/tests/dispatch.test.sh` with the real start hooks
- **`SC-AK-2341`, `SC-AK-2383`, `SC-AK-2384`** — the check of the ceilings, a new suite under `projects/agent-kit/tests/`
- **`SC-AK-2343` to `SC-AK-2356`** — `projects/agent-kit/tests/turn-entry-load.test.sh`, `projects/agent-kit/tests/task-context-load.test.sh`
- **`SC-AK-2357`** — a check of this tree over `CLAUDE.md` and the pattern `agent-kit-extend`
- **`SC-AK-2358` to `SC-AK-2377`, `SC-AK-2379`, `SC-AK-2387` to `SC-AK-2389`** — `projects/agent-kit/tests/skill-gate.test.sh`, `projects/agent-kit/tests/skill-gate-rearm.test.sh`, `projects/agent-kit/tests/dispatch.test.sh`
- **`SC-AK-2378`** — `projects/agent-kit/tests/handoff-entry-guard.test.sh`
