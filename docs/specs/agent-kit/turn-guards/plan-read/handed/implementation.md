# Binding — the owner gets the plan as a file before its window

A statement of the spec and the place where it is carried out. The link goes by the text of the
statement: a removed statement is removed together with its line.

## Rules

- **A window about a plan not yet approved stands only after the hand-off of its file.** — `projects/agent-kit/assets/checks/plan-handed.mjs:handedFault` — the call, its display, its outcome and its files; `projects/agent-kit/assets/checks/plan-commands.mjs:planAsk` — the task branch and the epic branch; scenarios `SC-AK-2273`, `SC-AK-2275`
- **The refusal lays the hand-off file and names the call that lifts it.** — `projects/agent-kit/assets/checks/plan-handed.mjs:handedFault`; scenario `SC-AK-2273`
- **An edit of the plan by any way asks for a new hand-off.** — `projects/agent-kit/assets/checks/plan-handed.mjs:handedFault` — the name by the fingerprint and the text of the file; scenario `SC-AK-2274`
- **The tree profile gives the hand-off tool, and an empty line lifts the check.** — `projects/agent-kit/assets/hooks/plan-ask-guard.sh` — the profile read in a subshell and the default `SendUserFile` for a profile without the line; `projects/agent-kit/assets/checks/flow-plan.mjs:planAskInput` — the tool and the calls of the session; scenario `SC-AK-2276`
