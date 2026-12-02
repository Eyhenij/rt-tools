# Binding — a fork is closed by a written decision, not by a question

A statement of the spec and the place where it is carried out. The link goes by the text of the
statement: a removed statement is removed together with its line.

- **A fork of the executor is closed by the fork decider, not by a question.** — `projects/agent-kit/assets/checks/fork.mjs:decideFork` — the line is written by `projects/agent-kit/assets/checks/fork.mjs:main`; scenarios `SC-AK-2110`, `SC-AK-2111`, `SC-AK-2112`, `SC-AK-2113`; the test is `projects/agent-kit/tests/fork.test.sh`
- **The fork decider never guesses.** — `projects/agent-kit/assets/checks/fork.mjs:decideFork` — the quotation is looked up by `projects/agent-kit/assets/checks/fork.mjs:main`; scenario `SC-AK-2114`
- **After the plan of the branch is approved, a question window to the owner is refused by day, and the refusal hands it to the fork decider.** — `projects/agent-kit/assets/hooks/after-plan-ask-guard.sh:forks` — a ready call per question. `projects/agent-kit/assets/checks/task-flow-script.mjs:runAskCall` — the command `ask-call`; scenarios `SC-AK-2115`, `SC-AK-2116`; the test is `projects/agent-kit/tests/after-plan-ask-guard.test.sh`
- **Every word of the owner lies verbatim in the knowledge base of the repository, and the decider reads it there.** — `projects/agent-kit/assets/hooks/owner-words.sh:entry` — the word and its commit. `projects/agent-kit/assets/hooks/git-guard-push-marks.sh:rt_push_mark_key` — the base keeps the mark. `projects/agent-kit/assets/checks/fork.mjs:sourcesOf` — the base among the owner's words; scenarios `SC-AK-2117`, `SC-AK-2118`
- **The direction of the product is rebuilt from the knowledge base at the planning of every task, and the decider takes its line as a ground.** — `projects/agent-kit/assets/checks/fork.mjs:lookUp` — the quotation of the line among the owner's words. `projects/agent-kit/assets/patterns/task-flow-start.md` — the rebuild at planning; scenario `SC-AK-2119`
