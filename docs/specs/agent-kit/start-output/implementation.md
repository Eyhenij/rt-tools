# The binding — the start output and the compaction instructions

A statement of the spec and the place where it is carried out. The link goes by the text of the
statement: a removed statement is removed together with its line.

- **The hook before compaction writes the handover as before and answers with the compaction instructions.** — `projects/agent-kit/assets/hooks/handoff-write.sh:instructions` — called after each of the three places the handover is written; scenario SC-AK-2391
- **The compaction instructions open with the order line.** — `projects/agent-kit/assets/hooks/handoff-write.sh:instructions` — the line «First, before any other call» is printed first; scenario SC-AK-2392
- **The state and the next step in the instructions are cut to 300 characters each.** — `projects/agent-kit/assets/hooks/handoff-write.sh:rt_handoff_instructions` — scenario SC-AK-2392
- **A manual compaction gets the same instructions as an automatic one.** — `projects/agent-kit/assets/hooks/handoff-write.sh:instructions` — the text does not depend on the trigger; scenario SC-AK-2393
- **Under a running push set the instructions name the handover file outside the tree.** — `projects/agent-kit/assets/hooks/handoff-write.sh:push_running` — under it `instructions` gets the path of `.claude/handoff/<branch>.md`; scenario SC-AK-2394
- **On the event before compaction the dispatcher joins the answers as plain text, the order line first.** — `projects/agent-kit/rust/src/answers.rs:plain` — called by `print` for `PreCompact` with two answers or more; scenario SC-AK-2385
- **The start limit is 9 500 characters: the host limit of 10 000 less a margin of 500.** — `projects/agent-kit/src/lib/start-ceilings.ts:START_LIMIT`
- **Every start hook declares its place and its ceiling in its header.** — `projects/agent-kit/assets/hooks/start-fit.sh:rt_start_ceiling` — the ceiling; the place — `projects/agent-kit/rust/src/hook_map.rs:places`
- **The ceilings, the separators between the parts and the reserve of the dispatcher add up within the start limit, and the layout refuses a sum past it.** — `projects/agent-kit/src/lib/start-ceilings.ts:startSum` — the sum; the refusal — `projects/agent-kit/src/lib/start-ceilings.ts:startCeilingProblems`, printed by `projects/agent-kit/src/lib/commands.ts:layoutRefusal`; scenarios SC-AK-2341, SC-AK-2383
- **A start hook with no declared ceiling is refused by the same check.** — `projects/agent-kit/src/lib/start-ceilings.ts:startCeilingProblems` — scenario SC-AK-2341
- **A tree lowers the start limit by its setting `startLimit` and cannot raise it.** — `projects/agent-kit/src/lib/config.ts:startLimit` — read; judged by `projects/agent-kit/src/lib/start-ceilings.ts:startCeilingProblems`; scenario SC-AK-2384
- **A tree that skips a start hook frees its share.** — `projects/agent-kit/src/lib/sync.ts:startCeilingProblems` — fed by the hooks `collectAssets` takes for the tree; scenario SC-AK-2342
- **The start output keeps within the start limit at every launch.** — `projects/agent-kit/assets/hooks/start-fit.sh:rt_start_fit` — called by every start hook that prints a part; scenario SC-AK-2399
- **A start part over its ceiling is given by the path of the file it lives in, never cut.** — `projects/agent-kit/assets/hooks/start-fit.sh:rt_start_fit` — the line «does not fit its start ceiling»; scenarios SC-AK-2344, SC-AK-2349
- **The start output goes in this order: the order line, "Where we stand", the handover, the map of the turn, the index of the laws, the re-arming line, the line of the main branch run, the glossary reference.** — `projects/agent-kit/rust/src/hook_map.rs:places` — by the places of the section "Data" of the spec; scenario SC-AK-2380
- **The dispatcher orders the start branches by their declared places, equal places by file name in byte order, and a branch with no place after every branch with one.** — `projects/agent-kit/rust/src/hook_map.rs:places` — names compared as bytes, called by `projects/agent-kit/rust/src/dispatch.rs:dispatch`; scenario SC-AK-2382
- **Every start answer reaches the host as an object with a context field, and a plain text keeps the place of its branch.** — `projects/agent-kit/rust/src/answers.rs:merge` — one answer of the start is merged too, by `print`; scenario SC-AK-2381
- **The order line is printed by a start hook of its own, at the first place.** — `projects/agent-kit/assets/hooks/start-order.sh:line` — place 10; scenario SC-AK-2395
- **The order line names the start rules the tree lays out, and a tree that lays out none gets no line.** — `projects/agent-kit/assets/hooks/start-order.sh:names` — scenarios SC-AK-2396, SC-AK-2397
- **On a task branch the order line says the first call is refused until the start rules are loaded; on the main branch it says they are loaded when work starts.** — `projects/agent-kit/assets/hooks/start-order.sh:rt_fact_main_branch` — scenarios SC-AK-2395, SC-AK-2398
- **A record of loaded rules that could not be written is named by one line after the order line, at the next start.** — `projects/agent-kit/assets/hooks/start-order.sh:mark` — the mark is removed once named; scenario SC-AK-2366
- **The section "Where we stand" of the progress arrives as text within the ceiling of its part.** — `projects/agent-kit/assets/hooks/task-context-load.sh:where` — both headings; scenarios SC-AK-2346, SC-AK-2347
- **Over the ceiling the section arrives as the path of the progress, not as its beginning.** — `projects/agent-kit/assets/hooks/task-context-load.sh:room` — what the paths leave of the ceiling; scenario SC-AK-2349
- **A progress with no such section gets the paths alone.** — `projects/agent-kit/assets/hooks/task-context-load.sh:head_text` — scenario SC-AK-2348
- **The plan, the whole progress and the grill arrive as paths.** — `projects/agent-kit/assets/hooks/task-context-load.sh:head_text` — scenario SC-AK-2350
- **A task branch without its folder gets the list of other task folders bounded at five, with the count of the rest.** — `projects/agent-kit/assets/hooks/task-context-load.sh:total` — scenario SC-AK-2351
- **The handover arrives as text within its own ceiling, and as its path over it.** — `projects/agent-kit/assets/hooks/turn-entry-load.sh:handoff_ceiling` — scenarios SC-AK-2343, SC-AK-2344
- **The ceiling of the handover is 4 500 characters, set by `RT_START_HANDOFF`.** — `projects/agent-kit/assets/hooks/turn-entry-load.sh:RT_START_HANDOFF`
- **Of two handovers the file written under a push set is given.** — `projects/agent-kit/assets/hooks/turn-entry-load.sh:fresher_handoff` — scenario SC-AK-2345
- **The map of the turn arrives as text within the rest of the ceiling of its hook, and as its path over it.** — `projects/agent-kit/assets/hooks/turn-entry-load.sh:used` — what the handover took; scenario SC-AK-2352
- **A tree lowers the ceiling of the map by `RT_START_MAP`; zero gives the map as its path.** — `projects/agent-kit/assets/hooks/turn-entry-load.sh:RT_START_MAP`; scenarios SC-AK-2576…SC-AK-2578
- **The glossary arrives as its path and its section "Not written here", the section within the ceiling of its part and by path over it.** — `projects/agent-kit/assets/hooks/glossary-load.sh:banned` — scenario SC-AK-2353
- **The section is found under `## Not written here` and `## Так не пишем`.** — `projects/agent-kit/assets/hooks/glossary-load.sh:banned` — scenario SC-AK-2354
- **A glossary without the section arrives as its path alone.** — `projects/agent-kit/assets/hooks/glossary-load.sh:banned` — an empty section prints no part; scenario SC-AK-2355
- **An index of the laws over its ceiling arrives as the path of the directory of the laws.** — `projects/agent-kit/assets/hooks/constitution-index.sh:rt_start_fit` — scenario SC-AK-2356
- **The root `CLAUDE.md` of this tree opens with the line ordering the start rules loaded first, by the rules tool, before any other call.** — `CLAUDE.md:task-delivery-loop` — scenario SC-AK-2357
- **The package documents the line in the pattern `agent-kit-extend` and writes no `CLAUDE.md` of a tree.** — `projects/agent-kit/assets/skills/agent-kit-extend.md:RT_START_RULES` — scenario SC-AK-2357
