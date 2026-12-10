# Binding — the claims of a plan a command refutes

A statement of the spec and the place where it is carried out. The link goes by the text of the
statement: a removed statement is removed together with its line.

## Rules

- **A plan whose claim one command refutes is not written, and a window about it is refused.** — `projects/agent-kit/assets/checks/plan-claims.mjs:claimsFault`; `projects/agent-kit/assets/checks/plan-claims.mjs:claimsOf`; `projects/agent-kit/assets/checks/flow-plan.mjs:writtenPlanProblem` — the write; `projects/agent-kit/assets/checks/plan-commands.mjs:planAsk` — the window; `projects/agent-kit/assets/checks/plan-commands.mjs:runPlanCommand` — `plan-claims`; scenarios `SC-AK-2174`…`SC-AK-2179`, `SC-AK-2183`
- **A number the row «Input» declares new that already stands as a scenario heading of the tree refuses the plan.** — `projects/agent-kit/assets/checks/plan-claims.mjs:claimsFault` — the row; `projects/agent-kit/assets/checks/plan-claims.mjs:claimsOf` — the port `taken`; `projects/agent-kit/assets/checks/flow-decision.mjs:newScenariosOf` — the numbers after «new:»; scenario `SC-AK-2188`
- **A file that calls a symbol of the Modules row and is not named by the footprint refuses the plan.** — `projects/agent-kit/assets/checks/plan-claims.mjs:claimsFault` — the row; `projects/agent-kit/assets/checks/plan-claims.mjs:claimsOf` — the port `callers`; scenario `SC-AK-2333`
- **A scenario number of the plan that no text of the tree names and that is below the highest of its prefix refuses the plan.** — `projects/agent-kit/assets/checks/plan-claims.mjs:claimsFault` — the row; `projects/agent-kit/assets/checks/plan-claims.mjs:claimsOf` — the port `scenarios`; scenario `SC-AK-2334`
- **A step check `grep -c` or `git grep -c` over more than one file, a mask or `-r` refuses the plan, unless its output goes on into `awk` or `paste`.** — `projects/agent-kit/assets/checks/plan-claims.mjs:claimsFault`; scenario `SC-AK-2335`
