# Report of the rules graph

Built by `npm run graph:rules` from `9a47b500c`: 492 nodes, 2298 links.
The graph is `projects/agent-kit/rules-graph/graph.json`; graphify reads it with `--graph`. Every list below is
debt for the revision of a law family to sort out, not a refusal.

## Resources nothing links to — 6

No other text names them in its header, a `Requires` line, an import, a binding or in backticks.

- **pitfalls:** git-workflow.2, git-workflow-commit, git-workflow-pr, git-workflow-pr.2, git-workflow-pr-body, task-flow-graph

## Rules nothing executes — 0

No `Requires` line and no binding of the companion to code: a hook, a check, a linter rule or a test.

- none

Not laid out in this tree, so their executors are unknown here: api-layer, shared-code.

## Articles nothing carries out — 184

Articles the companion of the rule marks «Not checked» or «Not carried out», of all its articles.

- turn-conduct — 28 of 65
- observability — 14 of 29
- task-flow-owner — 14 of 23
- autonomous-work — 13 of 22
- deploy-flow — 13 of 29
- browser-verification — 12 of 23
- git-workflow-hosting — 12 of 25
- doc-style — 9 of 22
- git-workflow — 9 of 22
- task-flow-plan — 8 of 26
- reuse-first — 7 of 15
- spec-driven — 7 of 32
- testing — 7 of 21
- status-report — 5 of 10
- epic-flow — 4 of 11
- code-design — 3 of 15
- git-workflow-push — 3 of 15
- typescript-conventions — 3 of 10
- angular-patterns — 2 of 5
- git-workflow-queue — 2 of 17
- styling-bem — 2 of 12
- task-flow-handover — 2 of 11
- component-structure — 1 of 4
- dependencies — 1 of 5
- lib-layers — 1 of 9
- platform-access — 1 of 3
- queue-audit — 1 of 10

## Glossary words used nowhere — 3

Of 57 words of the package glossary, these are said by no text of the package or its specs.

- SOLID, GRASP, Gang of Four, Role instance, Flow script

## Texts that state the same thing — 140

Pairs of texts whose bold statements share at least 60% of their words, with the
number of such statements and the first of them.

- `projects/agent-kit/assets/pitfalls/task-flow-owner.md` and `projects/agent-kit/assets/rules/task-flow-owner.md` — 22: «What needs the owner's word is taken from a list, not appraised on the spot.» / «What needs the owner's word is taken from a list, not appraised on the spot.»
- `projects/agent-kit/assets/pitfalls/observability.needs-app.md` and `projects/agent-kit/assets/rules/observability.needs-app.md` — 21: «The request number is created once per request and stands in every log line about it.» / «The request number is created once per request and stands in every log line about it.»
- `projects/agent-kit/assets/pitfalls/task-flow.2.md` and `projects/agent-kit/assets/rules/task-flow-plan.md` — 21: «The guard judges the declared transition, not the presence of files.» / «The guard judges the declared transition, not the presence of files.»
- `projects/agent-kit/assets/pitfalls/git-workflow.2.github.md` and `projects/agent-kit/assets/rules/git-workflow-hosting.github.md` — 19: «The PR of a task has the epic branch as its base — `gh pr create --base <ветка эпика>`.» / «The PR of a task has the epic branch as its base — `gh pr create --base <ветка эпика>`.»
- `projects/agent-kit/assets/pitfalls/task-flow-owner.md` and `projects/agent-kit/assets/pitfalls/task-flow.2.md` — 18: «What needs the owner's word is taken from a list, not appraised on the spot.» / «What needs the owner's word is taken from a list, not appraised on the spot.»
- `projects/agent-kit/assets/pitfalls/task-flow.2.md` and `projects/agent-kit/assets/rules/task-flow-owner.md` — 18: «What needs the owner's word is taken from a list, not appraised on the spot.» / «What needs the owner's word is taken from a list, not appraised on the spot.»
- `projects/agent-kit/assets/pitfalls/deploy-flow.azure.md` and `projects/agent-kit/assets/rules/deploy-flow.azure.md` — 17: «The pipeline judges by the makeup of the edit and does not run everything in a row.» / «The pipeline judges by the makeup of the edit and does not run everything in a row.»
- `projects/agent-kit/assets/pitfalls/deploy-flow.azure.md` and `projects/agent-kit/assets/rules/deploy-flow.gitlab.md` — 17: «The pipeline judges by the makeup of the edit and does not run everything in a row.» / «The pipeline judges by the makeup of the edit and does not run everything in a row.»
- `projects/agent-kit/assets/pitfalls/deploy-flow.github.md` and `projects/agent-kit/assets/rules/deploy-flow.azure.md` — 17: «The pipeline judges by the makeup of the edit and does not run everything in a row.» / «The pipeline judges by the makeup of the edit and does not run everything in a row.»
- `projects/agent-kit/assets/pitfalls/deploy-flow.github.md` and `projects/agent-kit/assets/rules/deploy-flow.gitlab.md` — 17: «The pipeline judges by the makeup of the edit and does not run everything in a row.» / «The pipeline judges by the makeup of the edit and does not run everything in a row.»
- `projects/agent-kit/assets/pitfalls/deploy-flow.gitlab.md` and `projects/agent-kit/assets/rules/deploy-flow.azure.md` — 17: «The pipeline judges by the makeup of the edit and does not run everything in a row.» / «The pipeline judges by the makeup of the edit and does not run everything in a row.»
- `projects/agent-kit/assets/pitfalls/deploy-flow.gitlab.md` and `projects/agent-kit/assets/rules/deploy-flow.gitlab.md` — 17: «The pipeline judges by the makeup of the edit and does not run everything in a row.» / «The pipeline judges by the makeup of the edit and does not run everything in a row.»
- `projects/agent-kit/assets/pitfalls/git-workflow.2.github.md` and `projects/agent-kit/assets/rules/git-workflow.github.md` — 17: «A commit into the main branch is refused by the guard.» / «A commit into the main branch is refused by the guard.»
- `projects/agent-kit/assets/pitfalls/git-workflow.2.azure.md` and `projects/agent-kit/assets/rules/git-workflow-push.azure.md` — 14: «A document goes in the same commit as the edit.» / «A document goes in the same commit as the edit.»
- `projects/agent-kit/assets/pitfalls/git-workflow.2.azure.md` and `projects/agent-kit/assets/rules/git-workflow.azure.md` — 14: «A commit into the main branch is refused by the guard.» / «A commit into the main branch is refused by the guard.»
- `projects/agent-kit/assets/pitfalls/git-workflow.2.github.md` and `projects/agent-kit/assets/rules/git-workflow-push.github.md` — 14: «A push is sent only by the path the push guard stands on.» / «A push is sent only by the path the push guard stands on.»
- `projects/agent-kit/assets/pitfalls/git-workflow.2.github.md` and `projects/agent-kit/assets/rules/git-workflow-queue.github.md` — 14: «The task key is set once, and all three name forms derive from it.» / «The task key is set once, and all three name forms derive from it.»
- `projects/agent-kit/assets/pitfalls/lists.md` and `projects/agent-kit/assets/rules/lists.md` — 14: «The page is assembled by the shared list-page component, not by markup of its own.» / «The page is assembled by the shared list-page component, not by markup of its own.»
- `projects/agent-kit/assets/pitfalls/git-workflow.2.azure.md` and `projects/agent-kit/assets/rules/git-workflow-push.github.md` — 13: «A push is sent only by the path the push guard stands on.» / «A push is sent only by the path the push guard stands on.»
- `projects/agent-kit/assets/pitfalls/git-workflow.2.azure.md` and `projects/agent-kit/assets/rules/git-workflow-push.gitlab.md` — 13: «A document goes in the same commit as the edit.» / «A document goes in the same commit as the edit.»
- `projects/agent-kit/assets/pitfalls/git-workflow.2.azure.md` and `projects/agent-kit/assets/rules/git-workflow.github.md` — 13: «A commit into the main branch is refused by the guard.» / «A commit into the main branch is refused by the guard.»
- `projects/agent-kit/assets/pitfalls/git-workflow.2.azure.md` and `projects/agent-kit/assets/rules/git-workflow.gitlab.md` — 13: «A commit into the main branch is refused by the guard.» / «A commit into the main branch is refused by the guard.»
- `projects/agent-kit/assets/pitfalls/git-workflow.2.github.md` and `projects/agent-kit/assets/rules/git-workflow-push.azure.md` — 13: «A document goes in the same commit as the edit.» / «A document goes in the same commit as the edit.»
- `projects/agent-kit/assets/pitfalls/git-workflow.2.github.md` and `projects/agent-kit/assets/rules/git-workflow-push.gitlab.md` — 13: «A document goes in the same commit as the edit.» / «A document goes in the same commit as the edit.»
- `projects/agent-kit/assets/pitfalls/git-workflow.2.github.md` and `projects/agent-kit/assets/rules/git-workflow.azure.md` — 13: «A commit into the main branch is refused by the guard.» / «A commit into the main branch is refused by the guard.»
- `projects/agent-kit/assets/pitfalls/git-workflow.2.github.md` and `projects/agent-kit/assets/rules/git-workflow.gitlab.md` — 13: «A commit into the main branch is refused by the guard.» / «A commit into the main branch is refused by the guard.»
- `projects/agent-kit/assets/pitfalls/git-workflow.2.gitlab.md` and `projects/agent-kit/assets/rules/git-workflow-push.azure.md` — 13: «A document goes in the same commit as the edit.» / «A document goes in the same commit as the edit.»
- `projects/agent-kit/assets/pitfalls/git-workflow.2.gitlab.md` and `projects/agent-kit/assets/rules/git-workflow-push.github.md` — 13: «A push is sent only by the path the push guard stands on.» / «A push is sent only by the path the push guard stands on.»
- `projects/agent-kit/assets/pitfalls/git-workflow.2.gitlab.md` and `projects/agent-kit/assets/rules/git-workflow-push.gitlab.md` — 13: «A document goes in the same commit as the edit.» / «A document goes in the same commit as the edit.»
- `projects/agent-kit/assets/pitfalls/git-workflow.2.gitlab.md` and `projects/agent-kit/assets/rules/git-workflow.azure.md` — 13: «A commit into the main branch is refused by the guard.» / «A commit into the main branch is refused by the guard.»
- `projects/agent-kit/assets/pitfalls/git-workflow.2.gitlab.md` and `projects/agent-kit/assets/rules/git-workflow.github.md` — 13: «A commit into the main branch is refused by the guard.» / «A commit into the main branch is refused by the guard.»
- `projects/agent-kit/assets/pitfalls/git-workflow.2.gitlab.md` and `projects/agent-kit/assets/rules/git-workflow.gitlab.md` — 13: «A commit into the main branch is refused by the guard.» / «A commit into the main branch is refused by the guard.»
- `projects/agent-kit/assets/pitfalls/browser-verification.md` and `projects/agent-kit/assets/rules/browser-verification.md` — 11: «The browser is driven by one driver on the pinned profile.» / «The browser is driven by one driver on the pinned profile.»
- `projects/agent-kit/assets/pitfalls/git-workflow.2.gitlab.md` and `projects/agent-kit/assets/rules/git-workflow-hosting.gitlab.md` — 11: «An MR in a chain has the previous branch as its base, not main.» / «An MR in a chain has the previous branch as its base, not main.»
- `projects/agent-kit/assets/pitfalls/spec-driven.2.md` and `projects/agent-kit/assets/rules/spec-driven.md` — 11: «Every statement is bound to a place in code, and the link is checked both ways.» / «Every statement is bound to code, checked both ways.»
- `projects/agent-kit/assets/pitfalls/git-workflow.2.azure.md` and `projects/agent-kit/assets/rules/git-workflow-hosting.azure.md` — 10: «A PR in a chain has the previous branch as its base, not main.» / «A PR in a chain has the previous branch as its base, not main.»
- `projects/agent-kit/assets/pitfalls/git-workflow.2.github.md` and `projects/agent-kit/assets/rules/git-workflow-hosting.gitlab.md` — 10: «The PR of a task has the epic branch as its base — `gh pr create --base <ветка эпика>`.» / «The MR of a task has the epic branch as its base — `glab mr create --target-branch <ветка эпика>`.»
- `projects/agent-kit/assets/pitfalls/queue-audit.github.md` and `projects/agent-kit/assets/rules/queue-audit.github.md` — 10: «A lagging column is found by the queue audit, not by eye.» / «A lagging column is found by the queue audit, not by eye.»
- `projects/agent-kit/assets/pitfalls/styling-bem.2.md` and `projects/agent-kit/assets/rules/styling-bem.md` — 10: «Every element class has its own style rule.» / «Every element class has its own style rule.»
- `projects/agent-kit/assets/pitfalls/deploy-flow.github.md` and `projects/agent-kit/assets/rules/deploy-flow.github.md` — 9: «What starts the rollout is named by the tree, not by the rule.» / «What starts the rollout is named by the tree.»
- `projects/agent-kit/assets/pitfalls/epic-flow.md` and `projects/agent-kit/assets/rules/epic-flow.md` — 9: «Work begins with the epic, and a task outside one is not taken.» / «Work begins with the epic, and a task outside one is not taken.»
- `projects/agent-kit/assets/pitfalls/git-workflow.2.azure.md` and `projects/agent-kit/assets/rules/git-workflow-hosting.gitlab.md` — 9: «A PR in a chain has the previous branch as its base, not main.» / «An MR in a chain has the previous branch as its base, not main.»
- `projects/agent-kit/assets/pitfalls/git-workflow.2.gitlab.md` and `projects/agent-kit/assets/rules/git-workflow-hosting.azure.md` — 9: «An MR in a chain has the previous branch as its base, not main.» / «A PR in a chain has the previous branch as its base, not main.»
- `projects/agent-kit/assets/pitfalls/git-workflow.2.gitlab.md` and `projects/agent-kit/assets/rules/git-workflow-hosting.github.md` — 9: «An MR in a chain has the previous branch as its base, not main.» / «A PR in a chain has the previous branch as its base, not main.»
- `projects/agent-kit/assets/pitfalls/git-workflow.2.gitlab.md` and `projects/agent-kit/assets/rules/git-workflow-queue.gitlab.md` — 9: «A created task is confirmed by the work queue's answer, not by the creation command's output.» / «A created task is confirmed by the work queue's answer, not by the creation command's output.»
- `projects/agent-kit/assets/pitfalls/lib-layers.md` and `projects/agent-kit/assets/rules/lib-layers.md` — 9: «A foreign symbol is not re-exported in either of the two forms.» / «A foreign symbol is not re-exported in either of the two forms.»
- `projects/agent-kit/assets/pitfalls/git-workflow.2.azure.md` and `projects/agent-kit/assets/rules/git-workflow-hosting.github.md` — 8: «A PR in a chain has the previous branch as its base, not main.» / «A PR in a chain has the previous branch as its base, not main.»
- `projects/agent-kit/assets/pitfalls/git-workflow.2.github.md` and `projects/agent-kit/assets/rules/git-workflow-hosting.azure.md` — 8: «A PR in a chain has the previous branch as its base, not main.» / «A PR in a chain has the previous branch as its base, not main.»
- `projects/agent-kit/assets/pitfalls/task-flow.2.md` and `projects/agent-kit/assets/rules/task-flow-handover.md` — 8: «The task folder is taken apart by the last commit before the PR opens, not after approval.» / «The task folder is taken apart by the last commit before the PR opens, not after approval.»
- `projects/agent-kit/assets/pitfalls/testing.2.md` and `projects/agent-kit/assets/rules/testing.md` — 8: «A scenario whose "Then" names a person and what they see is closed by an end-to-end test.» / «A "Then" naming a person and what they see is closed end to end.»
- `projects/agent-kit/assets/pitfalls/typescript-conventions.md` and `projects/agent-kit/assets/rules/typescript-conventions.md` — 8: «The kind of a declaration shows in the name prefix, and three linter rules hold that.» / «The kind of a declaration shows in the name prefix, and three linter rules hold that.»
- `projects/agent-kit/assets/pitfalls/component-structure.md` and `projects/agent-kit/assets/rules/component-structure.md` — 7: «The block class hangs on the host, not on a wrapper inside the template.» / «The block class hangs on the host, not on a wrapper inside the template.»
- `projects/agent-kit/assets/pitfalls/deploy-flow.azure.md` and `projects/agent-kit/assets/rules/deploy-flow.github.md` — 7: «What starts the rollout is named by the tree, not by the rule.» / «What starts the rollout is named by the tree.»
- `projects/agent-kit/assets/pitfalls/entity-conventions.needs-admin.md` and `projects/agent-kit/assets/rules/entity-conventions.needs-admin.md` — 7: «The aside opens by a route in the `ro` outlet, not by a service call.» / «The aside opens by a route in the `ro` outlet, not by a service call.»
- `projects/agent-kit/assets/pitfalls/git-workflow.2.azure.md` and `projects/agent-kit/assets/rules/git-workflow-queue.azure.md` — 7: «The state of a work item moves in the same motion as the work.» / «The state of a work item moves in the same motion as the work.»
- `projects/agent-kit/assets/pitfalls/reuse-first.md` and `projects/agent-kit/assets/rules/reuse-first.md` — 7: «The source of look is chosen by application, not by habit.» / «The source of look is chosen by application, not by habit.»
- `projects/agent-kit/assets/patterns/task-flow-cycle.md` and `projects/agent-kit/assets/pitfalls/task-flow-cycle.md` — 6: «The edit does not raise its own numbers.» / «The edit does not raise its own numbers.»
- `projects/agent-kit/assets/pitfalls/angular-patterns.md` and `projects/agent-kit/assets/rules/angular-patterns.md` — 6: «A subscription is declared once, not in the action method.» / «A subscription is declared once, not in the action method.»
- `projects/agent-kit/assets/pitfalls/deploy-flow.gitlab.md` and `projects/agent-kit/assets/rules/deploy-flow.github.md` — 6: «What starts the rollout is named by the tree, not by the rule.» / «What starts the rollout is named by the tree.»
- `projects/agent-kit/assets/pitfalls/doc-style.2.md` and `projects/agent-kit/assets/rules/doc-style.md` — 6: «An index is kept for a directory people read through it, not by walking it.» / «An index is kept only for a directory read through it.»
- `projects/agent-kit/assets/pitfalls/entity-models.md` and `projects/agent-kit/assets/rules/entity-models.md` — 6: «An entity has two sides, and both lie in the namespace `I<Entity>`.» / «An entity has two sides, and both lie in the namespace `I<Entity>`.»
- `projects/agent-kit/assets/pitfalls/git-workflow.2.github.md` and `projects/agent-kit/assets/rules/git-workflow-queue.gitlab.md` — 6: «A created task is confirmed by the work queue's answer, not by the creation command's output.» / «A created task is confirmed by the work queue's answer, not by the creation command's output.»
- `projects/agent-kit/assets/pitfalls/git-workflow.2.gitlab.md` and `projects/agent-kit/assets/rules/git-workflow-queue.github.md` — 6: «A created task is confirmed by the work queue's answer, not by the creation command's output.» / «A created task is confirmed by the work queue's answer, not by the creation command's output.»
- `projects/agent-kit/assets/patterns/task-flow-resume.md` and `projects/agent-kit/assets/pitfalls/task-flow-resume.md` — 5: «Do not ask the owner about what is recorded.» / «Do not ask the owner about what is recorded.»
- `projects/agent-kit/assets/pitfalls/mockups.needs-mockups.md` and `projects/agent-kit/assets/rules/mockups.needs-mockups.md` — 5: «A kit component on a design-tool sheet is a copy of the kit, and the copy drifts.» / «A kit component on a design-tool sheet is a copy of the kit, and the copy drifts.»
- `projects/agent-kit/assets/patterns/doc-style-human.md` and `projects/agent-kit/assets/pitfalls/doc-style-human.md` — 4: «A promise about the behaviour of an outside service names what backs it.» / «A promise about the behaviour of an outside service names what backs it.»
- `projects/agent-kit/assets/pitfalls/platform-access.md` and `projects/agent-kit/assets/rules/platform-access.md` — 4: «The global object comes by the `WINDOW` token, not taken directly.» / «The global object comes by the `WINDOW` token, not taken directly.»
- `projects/agent-kit/assets/laws/entity-models.md` and `projects/agent-kit/assets/rules/entity-models.md` — 3: «The contract side is not written by hand.» / «The contract side is not written by hand — it is declared as an alias.»
- `projects/agent-kit/assets/laws/entity-models.md` and `projects/agent-kit/assets/pitfalls/entity-models.md` — 3: «The contract side is not written by hand.» / «The contract side is not written by hand — it is declared as an alias.»
- `projects/agent-kit/assets/patterns/task-flow-archive.md` and `projects/agent-kit/assets/pitfalls/task-flow-archive.md` — 3: «The folder is taken apart before the PR opens — later nobody remembers it.» / «The folder is taken apart before the PR opens — later nobody remembers it.»
- `projects/agent-kit/assets/patterns/task-flow-close.md` and `projects/agent-kit/assets/pitfalls/task-flow-close.2.md` — 3: «The texts are edited before the folder is taken apart:» / «The texts are edited before the folder is taken apart:»
- `projects/agent-kit/assets/pitfalls/dependencies.md` and `projects/agent-kit/assets/rules/dependencies.md` — 3: «A fresh version waits first, and one needed before the term is written out separately.» / «A fresh version waits first, and one needed before the term is written out separately.»
- `projects/agent-kit/assets/pitfalls/git-workflow.2.github.md` and `projects/agent-kit/assets/rules/git-workflow-queue.azure.md` — 3: «A created task is confirmed by the work queue's answer, not by the creation command's output.» / «A created work item is confirmed by the work queue's answer, not by the creation command's output.»
- `projects/agent-kit/assets/pitfalls/git-workflow.2.gitlab.md` and `projects/agent-kit/assets/rules/git-workflow-queue.azure.md` — 3: «A created task is confirmed by the work queue's answer, not by the creation command's output.» / «A created work item is confirmed by the work queue's answer, not by the creation command's output.»
- `projects/agent-kit/assets/pitfalls/git-workflow.2.gitlab.md` and `projects/agent-kit/assets/rules/queue-audit.github.md` — 3: «A lagging list is found by the queue audit, not by eye.» / «A lagging column is found by the queue audit, not by eye.»
- `projects/agent-kit/assets/pitfalls/git-workflow.2.gitlab.md` and `projects/agent-kit/assets/pitfalls/queue-audit.github.md` — 3: «A lagging list is found by the queue audit, not by eye.» / «A lagging column is found by the queue audit, not by eye.»
- `projects/agent-kit/assets/pitfalls/navigation.md` and `projects/agent-kit/assets/rules/navigation.md` — 3: «An item is declared once and serves as the source of both the menu and route gating.» / «An item is declared once and serves as the source of both the menu and route gating.»
- `projects/agent-kit/assets/pitfalls/task-flow.2.md` and `projects/agent-kit/assets/rules/task-flow.md` — 3: «A state line never stands ahead of the measured state.» / «A state line never stands ahead of the measured state.»
- `projects/agent-kit/assets/laws/code-structure.md` and `projects/agent-kit/assets/rules/typescript-conventions.md` — 2: «A file name that promises a kind of declaration finds that declaration inside.» / «A file name suffix promises a declaration of that kind inside.»
- `projects/agent-kit/assets/patterns/git-workflow-commit.github.md` and `projects/agent-kit/assets/pitfalls/git-workflow-commit.github.md` — 2: «An amend goes through the same hooks as a commit.» / «An amend goes through the same hooks as a commit.»
- `projects/agent-kit/assets/patterns/git-workflow-docker.md` and `projects/agent-kit/assets/pitfalls/git-workflow-docker.md` — 2: «The daemon restart is declared done by the application's state.» / «The daemon restart is declared done by the application's state.»
- `projects/agent-kit/assets/patterns/git-workflow-secrets.md` and `projects/agent-kit/assets/pitfalls/git-workflow-secrets.md` — 2: «Looking for the key by a search over the production stack and drawing a conclusion.» / «Looking for the key by a search over the production stack and drawing a conclusion.»
- `projects/agent-kit/assets/patterns/git-workflow-stack.md` and `projects/agent-kit/assets/pitfalls/git-workflow-stack.md` — 2: «The lower branch's history is not rewritten.» / «The lower branch's history is not rewritten.»
- `projects/agent-kit/assets/patterns/task-flow-close.md` and `projects/agent-kit/assets/pitfalls/task-flow-close.md` — 2: «"What of the law is not here" in a rule.» / «"What of the law is not here" in a rule.»
- `projects/agent-kit/assets/patterns/task-flow-graph.needs-graph.md` and `projects/agent-kit/assets/pitfalls/task-flow-graph.needs-graph.md` — 2: «A free-text query looks like the entry point and is not.» / «A free-text query looks like the entry point and is not.»
- `projects/agent-kit/assets/pitfalls/git-workflow.2.azure.md` and `projects/agent-kit/assets/rules/git-workflow-queue.github.md` — 2: «The board holds work items, not PRs about them.» / «The board holds tasks, not PRs about them.»
- `projects/agent-kit/assets/pitfalls/git-workflow.2.azure.md` and `projects/agent-kit/assets/rules/git-workflow-queue.gitlab.md` — 2: «Work items fixed by one edit are merged before the branch merge.» / «Tasks fixed by one edit are merged before the branch merge.»
- `projects/agent-kit/assets/pitfalls/git-workflow.2.azure.md` and `projects/agent-kit/assets/rules/queue-audit.github.md` — 2: «A branch with an open PR lags behind its base silently.» / «A branch with an open PR lags behind its base silently.»
- `projects/agent-kit/assets/pitfalls/git-workflow.2.azure.md` and `projects/agent-kit/assets/pitfalls/queue-audit.github.md` — 2: «A branch with an open PR lags behind its base silently.» / «A branch with an open PR lags behind its base silently.»
- `projects/agent-kit/assets/pitfalls/git-workflow.2.github.md` and `projects/agent-kit/assets/pitfalls/git-workflow.github.md` — 2: «The draft is not lifted from a branch that does not merge.» / «Draft is not lifted from a branch that does not merge.»
- `projects/agent-kit/assets/pitfalls/queue-audit.github.md` and `projects/agent-kit/assets/rules/git-workflow-queue.gitlab.md` — 2: «A lagging column is found by the queue audit, not by eye.» / «A lagging list is found by the queue audit, not by eye.»
- `projects/agent-kit/assets/rules/git-workflow-queue.gitlab.md` and `projects/agent-kit/assets/rules/queue-audit.github.md` — 2: «A lagging list is found by the queue audit, not by eye.» / «A lagging column is found by the queue audit, not by eye.»
- `projects/agent-kit/assets/laws/autonomous-work.md` and `projects/agent-kit/assets/rules/autonomous-work.md` — 1: «The owner's order to work alone is no approval.» / «The order to work alone is not an approval.»
- `projects/agent-kit/assets/laws/code-structure.md` and `projects/agent-kit/assets/pitfalls/typescript-conventions.md` — 1: «A type is taken from the package where it is declared.» / «A type is taken from the package where it is declared.»
- `projects/agent-kit/assets/laws/delivery.md` and `projects/agent-kit/assets/rules/git-workflow-queue.azure.md` — 1: «The work queue holds tasks, not PRs about them.» / «The board holds work items, not PRs about them.»
- `projects/agent-kit/assets/laws/delivery.md` and `projects/agent-kit/assets/rules/git-workflow-queue.github.md` — 1: «The work queue holds tasks, not PRs about them.» / «The board holds tasks, not PRs about them.»
- `projects/agent-kit/assets/laws/delivery.md` and `projects/agent-kit/assets/pitfalls/git-workflow.2.azure.md` — 1: «The work queue holds tasks, not PRs about them.» / «The board holds work items, not PRs about them.»
- `projects/agent-kit/assets/laws/delivery.md` and `projects/agent-kit/assets/pitfalls/git-workflow.2.github.md` — 1: «The work queue holds tasks, not PRs about them.» / «The board holds tasks, not PRs about them.»
- `projects/agent-kit/assets/laws/entity-editing.md` and `projects/agent-kit/assets/laws/lists.md` — 1: «While the record is loading, the place of the fields shows that loading is in progress.» / «While the list is loading, the place of the rows shows that loading is in progress.»
- `projects/agent-kit/assets/laws/frontend-application.md` and `projects/agent-kit/assets/rules/styling-bem.md` — 1: «Every class in the markup has a style rule of its own.» / «Every element class has its own style rule.»
- `projects/agent-kit/assets/laws/frontend-application.md` and `projects/agent-kit/assets/pitfalls/styling-bem.2.md` — 1: «Every class in the markup has a style rule of its own.» / «Every element class has its own style rule.»
- `projects/agent-kit/assets/laws/project-documentation.md` and `projects/agent-kit/assets/pitfalls/doc-style.2.md` — 1: «An image is edited by the same change as the text it depicts.» / «A diagram is edited by the same change as the text it depicts.»
- `projects/agent-kit/assets/laws/verifiability.md` and `projects/agent-kit/assets/pitfalls/testing.2.md` — 1: «A test switched off by an environment flag does not count as coverage.» / «An end-to-end test switched off by an environment variable does not count as coverage.»
- `projects/agent-kit/assets/laws/verifiability.md` and `projects/agent-kit/assets/rules/testing.md` — 1: «A check that lacks a command it needs, or ran past its limit, refuses and names the way out.» / «A check that lacks a command it needs, or ran past its limit, refuses and names the way out.»
- `projects/agent-kit/assets/patterns/git-workflow-commit.azure.md` and `projects/agent-kit/assets/pitfalls/git-workflow-commit.azure.md` — 1: «An audit right after adding answers "no" when the card already stands.» / «An audit right after adding answers "no" when the card already stands.»
- `projects/agent-kit/assets/patterns/git-workflow-commit.azure.md` and `projects/agent-kit/assets/pitfalls/git-workflow-commit.github.md` — 1: «An audit right after adding answers "no" when the card already stands.» / «An audit right after adding answers "no" when the card already stands.»
- `projects/agent-kit/assets/patterns/git-workflow-commit.azure.md` and `projects/agent-kit/assets/pitfalls/git-workflow-commit.gitlab.md` — 1: «An audit right after adding answers "no" when the card already stands.» / «An audit right after adding answers "no" when the card already stands.»
- `projects/agent-kit/assets/patterns/git-workflow-commit.github.md` and `projects/agent-kit/assets/pitfalls/git-workflow-commit.azure.md` — 1: «An audit right after adding answers "no" when the card already stands.» / «An audit right after adding answers "no" when the card already stands.»
- `projects/agent-kit/assets/patterns/git-workflow-commit.github.md` and `projects/agent-kit/assets/pitfalls/git-workflow-commit.gitlab.md` — 1: «An audit right after adding answers "no" when the card already stands.» / «An audit right after adding answers "no" when the card already stands.»
- `projects/agent-kit/assets/patterns/git-workflow-commit.gitlab.md` and `projects/agent-kit/assets/pitfalls/git-workflow-commit.azure.md` — 1: «An audit right after adding answers "no" when the card already stands.» / «An audit right after adding answers "no" when the card already stands.»
- `projects/agent-kit/assets/patterns/git-workflow-commit.gitlab.md` and `projects/agent-kit/assets/pitfalls/git-workflow-commit.github.md` — 1: «An audit right after adding answers "no" when the card already stands.» / «An audit right after adding answers "no" when the card already stands.»
- `projects/agent-kit/assets/patterns/git-workflow-commit.gitlab.md` and `projects/agent-kit/assets/pitfalls/git-workflow-commit.gitlab.md` — 1: «An audit right after adding answers "no" when the card already stands.» / «An audit right after adding answers "no" when the card already stands.»
- `projects/agent-kit/assets/patterns/git-workflow-merge.md` and `projects/agent-kit/assets/pitfalls/git-workflow-merge.md` — 1: «A merge carries edits of files, not edits of an application.» / «A merge carries edits of files, not edits of an application.»
- `projects/agent-kit/assets/patterns/git-workflow-migration.md` and `projects/agent-kit/assets/pitfalls/git-workflow-migration.md` — 1: «The guard's question is not lifted by the form of the query.» / «The guard's question is not lifted by the form of the query.»
- `projects/agent-kit/assets/patterns/task-flow-handoff.md` and `projects/agent-kit/assets/pitfalls/task-flow-handoff.md` — 1: «The session closes at the second threshold instead of starting a new stage on it.» / «The session closes at the second threshold instead of starting a new stage on it.»
- `projects/agent-kit/assets/patterns/task-flow-start.md` and `projects/agent-kit/assets/pitfalls/task-flow-start.md` — 1: «The grill is written to disk at once, not stored up in the conversation.» / «The grill is written to disk at once, not stored up in the conversation.»
- `projects/agent-kit/assets/pitfalls/code-design.md` and `projects/agent-kit/assets/rules/code-design.md` — 1: «Coupling counted only after the edit.» / «Coupling is counted before and after the edit.»
- `projects/agent-kit/assets/pitfalls/doc-style.2.md` and `projects/agent-kit/assets/rules/git-workflow-push.azure.md` — 1: «A document goes in the same commit as the change it describes.» / «A document goes in the same commit as the edit.»
- `projects/agent-kit/assets/pitfalls/doc-style.2.md` and `projects/agent-kit/assets/rules/git-workflow-push.github.md` — 1: «A document goes in the same commit as the change it describes.» / «A document goes in the same commit as the edit.»
- `projects/agent-kit/assets/pitfalls/doc-style.2.md` and `projects/agent-kit/assets/rules/git-workflow-push.gitlab.md` — 1: «A document goes in the same commit as the change it describes.» / «A document goes in the same commit as the edit.»
- `projects/agent-kit/assets/pitfalls/doc-style.2.md` and `projects/agent-kit/assets/pitfalls/git-workflow.2.azure.md` — 1: «A document goes in the same commit as the change it describes.» / «A document goes in the same commit as the edit.»
- `projects/agent-kit/assets/pitfalls/doc-style.2.md` and `projects/agent-kit/assets/pitfalls/git-workflow.2.github.md` — 1: «A document goes in the same commit as the change it describes.» / «A document goes in the same commit as the edit.»
- `projects/agent-kit/assets/pitfalls/doc-style.2.md` and `projects/agent-kit/assets/pitfalls/git-workflow.2.gitlab.md` — 1: «A document goes in the same commit as the change it describes.» / «A document goes in the same commit as the edit.»
- `projects/agent-kit/assets/pitfalls/epic-flow.md` and `projects/agent-kit/assets/rules/git-workflow.github.md` — 1: «Work begins with the epic, and a task outside one is not taken.» / «Work begins with the epic, and the branch of a task is taken from the epic branch.»
- `projects/agent-kit/assets/pitfalls/epic-flow.md` and `projects/agent-kit/assets/rules/git-workflow.gitlab.md` — 1: «Work begins with the epic, and a task outside one is not taken.» / «Work begins with the epic, and the branch of a task is taken from the epic branch.»
- `projects/agent-kit/assets/pitfalls/epic-flow.md` and `projects/agent-kit/assets/pitfalls/git-workflow.2.github.md` — 1: «Work begins with the epic, and a task outside one is not taken.» / «Work begins with the epic, and the branch of a task is taken from the epic branch.»
- `projects/agent-kit/assets/pitfalls/epic-flow.md` and `projects/agent-kit/assets/pitfalls/git-workflow.2.gitlab.md` — 1: «Work begins with the epic, and a task outside one is not taken.» / «Work begins with the epic, and the branch of a task is taken from the epic branch.»
- `projects/agent-kit/assets/pitfalls/git-workflow.2.github.md` and `projects/agent-kit/assets/rules/epic-flow.md` — 1: «Work begins with the epic, and the branch of a task is taken from the epic branch.» / «Work begins with the epic, and a task outside one is not taken.»
- `projects/agent-kit/assets/pitfalls/git-workflow.2.gitlab.md` and `projects/agent-kit/assets/rules/epic-flow.md` — 1: «Work begins with the epic, and the branch of a task is taken from the epic branch.» / «Work begins with the epic, and a task outside one is not taken.»
- `projects/agent-kit/assets/pitfalls/git-workflow.github.md` and `projects/agent-kit/assets/rules/git-workflow-hosting.github.md` — 1: «Draft is not lifted from a branch that does not merge.» / «The draft is not lifted from a branch that does not merge.»
- `projects/agent-kit/assets/pitfalls/git-workflow.github.md` and `projects/agent-kit/assets/rules/git-workflow.github.md` — 1: «The working tree is not emptied for a tool run.» / «The working tree is not emptied for a tool run.»
- `projects/agent-kit/assets/pitfalls/queue-audit.github.md` and `projects/agent-kit/assets/rules/git-workflow-hosting.azure.md` — 1: «A branch with an open PR lags behind its base silently.» / «A branch with an open PR lags behind its base silently.»
- `projects/agent-kit/assets/pitfalls/queue-audit.github.md` and `projects/agent-kit/assets/rules/git-workflow-hosting.gitlab.md` — 1: «A branch with an open PR lags behind its base silently.» / «A branch with an open MR lags behind its base silently.»
- `projects/agent-kit/assets/pitfalls/queue-audit.github.md` and `projects/agent-kit/assets/rules/git-workflow-queue.azure.md` — 1: «Work that one session cannot close is marked in two places, and they are audited.» / «Work that one session cannot close is marked in two places, and they are audited.»
- `projects/agent-kit/assets/pitfalls/write-a-skill.md` and `projects/agent-kit/assets/skills/write-a-skill.md` — 1: «What goes stale together with the code.» / «What goes stale together with the code.»
- `projects/agent-kit/assets/rules/epic-flow.md` and `projects/agent-kit/assets/rules/git-workflow.github.md` — 1: «Work begins with the epic, and a task outside one is not taken.» / «Work begins with the epic, and the branch of a task is taken from the epic branch.»
- `projects/agent-kit/assets/rules/epic-flow.md` and `projects/agent-kit/assets/rules/git-workflow.gitlab.md` — 1: «Work begins with the epic, and a task outside one is not taken.» / «Work begins with the epic, and the branch of a task is taken from the epic branch.»
- `projects/agent-kit/assets/rules/git-workflow-hosting.azure.md` and `projects/agent-kit/assets/rules/queue-audit.github.md` — 1: «A branch with an open PR lags behind its base silently.» / «A branch with an open PR lags behind its base silently.»
- `projects/agent-kit/assets/rules/git-workflow-hosting.gitlab.md` and `projects/agent-kit/assets/rules/queue-audit.github.md` — 1: «A branch with an open MR lags behind its base silently.» / «A branch with an open PR lags behind its base silently.»
- `projects/agent-kit/assets/rules/git-workflow-queue.azure.md` and `projects/agent-kit/assets/rules/queue-audit.github.md` — 1: «Work that one session cannot close is marked in two places, and they are audited.» / «Work that one session cannot close is marked in two places, and they are audited.»
