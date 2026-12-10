# The binding — the start rules and the rules of the step

A statement of the spec and the place where it is carried out. The link goes by the text of the
statement: a removed statement is removed together with its line. The start requirement lives in
`projects/agent-kit/assets/hooks/skill-gate-start.sh`, which the gate sources as the first line of
its judgement; the step delivery lives in `projects/agent-kit/assets/hooks/step-rules.sh`.

- **A call that went through on a task branch brings the start rules the record lacks, then the rules of the step.** — `projects/agent-kit/assets/hooks/step-rules.sh:rt_step_missing` — the texts are put together by `rt_step_answer`; scenarios SC-AK-2579, SC-AK-2581
- **The rules come after the call, not before it.** — `projects/agent-kit/assets/hooks/step-rules.sh:rt_step_answer` — the declaration `# rt-hook: PostToolUse .*`; scenario SC-AK-2579
- **One answer stays within the limit of the host, and what does not fit comes with the next call.** — `projects/agent-kit/assets/hooks/step-rules.sh:limit` — scenario SC-AK-2580
- **A rule longer than the limit is named by its path, once, and is not recorded as loaded.** — `projects/agent-kit/assets/hooks/step-rules.sh:long` — scenario SC-AK-2586
- **A change of the step brings only the rules the record lacks.** — `projects/agent-kit/assets/hooks/step-rules.sh:rt_gate_record_has` — scenario SC-AK-2581
- **After an edit nothing comes.** — `projects/agent-kit/assets/hooks/step-rules.sh:NotebookEdit` — scenario SC-AK-2579
- **Of two calls of one message that end side by side only one brings the rules.** — `projects/agent-kit/assets/hooks/step-rules.sh:lock` — scenario SC-AK-2579
- **The step is measured in the background, and no call waits for it.** — `projects/agent-kit/assets/hooks/step-rules.sh:rt_step_measure` — scenario SC-AK-2582
- **The step is measured anew when the head or the task folder moved, after a command that talks to the server, and every five minutes.** — `projects/agent-kit/assets/hooks/step-rules.sh:stamp` — scenario SC-AK-2582
- **With no engine, a broken one or an answer for another branch only the start rules come.** — `projects/agent-kit/assets/hooks/step-rules.sh:step_rules` — scenario SC-AK-2584
- **Each rule that came writes `step-deliver` with the rule, the step and the characters.** — `projects/agent-kit/assets/hooks/step-rules.sh:rt_note` — scenario SC-AK-2585
- **On a task branch the gate refuses an edit, and a call that needs a rule of its area, while a start rule is missing from the record.** — `projects/agent-kit/assets/hooks/skill-gate-start.sh:rt_gate_start` — called by `projects/agent-kit/assets/hooks/skill-gate.sh:rt_gate_start` before the maps for an edit and after them for an area; scenarios SC-AK-2358, SC-AK-2359, SC-AK-2361, SC-AK-2583
- **The gate is declared on every tool, and a call outside the kinds of an area ends before the maps.** — `projects/agent-kit/assets/hooks/skill-gate.sh:rt_gate_area_tool` — the declaration `# rt-hook: PreToolUse .*`; the list of the kinds — `projects/agent-kit/assets/hooks/skill-gate-start.sh:rt_gate_area_tool`; scenarios SC-AK-2371, SC-AK-2372
- **The refusal names the missing start rules and says they come by themselves with any other call.** — `projects/agent-kit/assets/hooks/skill-gate-start.sh:reason` — scenario SC-AK-2361
- **With one start rule loaded the refusal names only the other.** — `projects/agent-kit/assets/hooks/skill-gate-start.sh:missing` — scenario SC-AK-2360
- **The start refusal comes before the delivery of an area.** — `projects/agent-kit/assets/hooks/skill-gate.sh:rt_gate_start` — the gate exits on the refusal of an edit before it reads a map, and on that of a command before it delivers a rule; scenario SC-AK-2361
- **A start refusal is written as `gate-deny` with the reason `start`.** — `projects/agent-kit/assets/hooks/skill-gate-start.sh:RT_DECIDE_NOTE` — `why=start`; counted by `projects/agent-kit/assets/checks/record-count.mjs:GATE_REASONS`; scenario SC-AK-2377
- **A load of a start rule passes: by the rules tool, or a whole read of its `SKILL.md` by the read tool.** — `projects/agent-kit/assets/hooks/skill-gate-start.sh:rt_gate_start` — neither tool is among the calls it judges — scenario SC-AK-2362
- **The take-down tools pass: `TaskStop`, `KillShell`, `KillBash`, `CronDelete`, `CronList`, `ToolSearch` and `TaskOutput`.** — `projects/agent-kit/assets/hooks/facts-start.sh:rt_takedown_tool` — scenario SC-AK-2363
- **A write of the progress of the current branch passes.** — `projects/agent-kit/assets/hooks/skill-gate-start.sh:_rt_gate_start_progress` — scenario SC-AK-2363
- **The take-down list is one shared function, read by the hook of the stop of the owner.** — `projects/agent-kit/assets/hooks/facts-start.sh:rt_takedown_tool` — read by `projects/agent-kit/assets/hooks/owner-stop-call-guard.sh:rt_takedown_tool`; scenario SC-AK-2387
- **A call that carries `agent_id` is not judged.** — `projects/agent-kit/assets/hooks/skill-gate-start.sh:agent` — scenario SC-AK-2364
- **A call with no session id is not judged.** — `projects/agent-kit/assets/hooks/skill-gate-start.sh:nosession` — scenario SC-AK-2365
- **A start rule the tree does not lay out is not demanded.** — `projects/agent-kit/assets/hooks/skill-gate-start.sh:rules` — only the rules whose `SKILL.md` stands in the tree; scenario SC-AK-2370
- **A tree that lays out no start rule, or does not lay out the gate, gets no start requirement.** — `projects/agent-kit/assets/hooks/skill-gate-start.sh:rules` — an empty list ends the check; without the gate the file is never sourced; scenario SC-AK-2379
- **A missing record means no rule is loaded.** — `projects/agent-kit/assets/hooks/gate-record.sh:rt_gate_record_has` — scenario SC-AK-2361
- **Where the record cannot be written the start requirement lets the call pass and leaves a mark the next start names.** — `projects/agent-kit/assets/hooks/gate-record.sh:rt_gate_record_writable` — the mark of the copy `projects/agent-kit/assets/hooks/gate-record.sh:rt_gate_unwritten_file`, named by `projects/agent-kit/assets/hooks/start-order.sh:mark`; scenario SC-AK-2366
- **Whether the record can be written is checked on every call.** — `projects/agent-kit/assets/hooks/skill-gate-start.sh:rt_gate_record_writable` — scenario SC-AK-2388
- **After compaction or clearing the rules come again with the first call.** — `projects/agent-kit/assets/hooks/skill-gate-rearm.sh:record` — removed at `compact` and `clear`; scenarios SC-AK-2367, SC-AK-2368
- **The re-arming line names the start rules first.** — `projects/agent-kit/assets/hooks/skill-gate-rearm.sh:start` — scenario SC-AK-2367
- **The guard of a session started from a handover reads the record of the gate alone.** — `projects/agent-kit/assets/hooks/handoff-entry-guard.sh:rt_gate_record_has` — scenario SC-AK-2378
- **The package names the rule of work conduct as the start rule, `RT_TASK_FLOW_RULE` with the default `task-flow`, and a tree adds its own in `RT_START_RULES`.** — `projects/agent-kit/assets/hooks/facts-start.sh:rt_start_rules` — scenario SC-AK-2369
- **`RT_START_RULES` and `RT_TASK_FLOW_RULE` are read from the environment alone, declared in the `env` section of `.claude/settings.json`.** — `projects/agent-kit/assets/hooks/facts-start.sh:rt_start_rules` — the declaration of this tree — `.claude/settings.json:RT_START_RULES`; scenario SC-AK-2389
- **A value in `.claude/settings.local.json` overrides the shared one on that machine and takes effect from the next call.** — Not checked by a run: the host merges the two settings files into the environment; the live probe of the plan confirmed it, scenario SC-AK-2390
- **The main branch is found by one function: `RT_MAIN_BRANCH` of the environment, then the line of the profile of the copy read as text, then the pointer of the remote repository, then `origin/main`, `origin/master`, and `main` last.** — `projects/agent-kit/assets/hooks/facts-start.sh:rt_fact_main_branch` — read by `projects/agent-kit/assets/hooks/git-guard-main.sh:rt_fact_main_branch` and `projects/agent-kit/assets/hooks/skill-gate-start.sh:rt_fact_main_branch`; scenario SC-AK-2374
- **Off a task branch the start requirement refuses nothing.** — `projects/agent-kit/assets/hooks/skill-gate-start.sh:main` — scenario SC-AK-2373
- **The branch judged is that of the copy the call runs in.** — `projects/agent-kit/assets/hooks/skill-gate-start.sh:copy` — scenario SC-AK-2375
- **Where the gate cannot read the branch the start requirement refuses nothing.** — `projects/agent-kit/assets/hooks/skill-gate-start.sh:branch` — scenario SC-AK-2376
