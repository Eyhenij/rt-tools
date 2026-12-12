# deploy-flow — what is its own here

The names and bindings of this tree, next to the rule `SKILL.md` beside it. Work with the queue,
the branch, the commit and the request are the rule `git-workflow`, and its own lies in
`implementation.md` beside it.

## What it is called here

- **In the rule** — Here
- **a rollout** — a manual start of `deploy.yml` (the receiver and web images to the node) or `deploy-auth.yml`
- **a package release** — a manual start of the publication workflow, one workflow per package
- **the changelog** — `projects/<package>/CHANGELOG.md`, a section per release built by `tools/changelog-release.mjs`

## Where it lives

- **the rollout workflows** — `.github/workflows/deploy.yml` and `.github/workflows/deploy-auth.yml`
- **the publication workflows** — `.github/workflows/` — one workflow per package

## Where the articles are carried out

The first column is the article verbatim, as it is written in the section «How the law applies
here» (the bold part of the item). An article without a line and a line without an article are a
divergence: the rule promises what the tree does not have, or the tree holds what the rule is
silent about.

- **The pipeline judges by the makeup of the edit.** — `.github/workflows/ci.yml:Affected` — the step calls `pnpm run test:affected` against the main branch, the same command as the push set. `tools/test-affected.mjs:affectedProjects` takes the projects the edit reaches, and only their targets run. A branch of texts alone runs none.
- **What starts the rollout is named by the tree.** — `.github/workflows/deploy.yml:workflow_dispatch` — here the only trigger is manual: a merge rolls out nothing. What is actually rolled out is asked of the last successful rollout: `gh run list --workflow=deploy.yml --status=success --limit 1 --json headSha`.
- **Variables, secrets and name records are set before the merge.** — **Not carried out.** Here the rollout goes not from a merge but from a manual start, and the boundary for variables, secrets and name records is the start itself: before it, not before a merge.
- **A migration with no reverse merges after a production storage copy named in the PR.** — Not checked: that a copy was restored leaves no trace in the tree, and the PR body is read by a person. The migrations are `prisma/migrations`; the copy is restored by the node's dump script.
- **The production stack is raised locally before the merge.** — Not checked: that the stack was raised leaves no trace in the tree. The stack is `docker-compose.prod.yml`, the same one that travels to the node; it is raised by `docker compose -f docker-compose.prod.yml up`.
- **A variable read by several procedures goes first to a production-build stand.** — Not checked: which variable has several readers is known only to a search over the code, and a stand from the production build is raised by the person who turns the variable on.
- **The production name is confirmed by its live answer.** — Not checked: the name lives in the tree's settings and texts, and nothing asks the network for it. It is asked by the command written in the article.
- **Data screens need and migrations do not create is a rollout step.** — Not checked: whether a screen shows an empty list for an empty answer is invisible to a check, and the rollout of this tree raises images and seeds nothing: neither `prisma/` nor `.github/workflows/deploy.yml` holds a seed.
- **A runner move is closed by a label search across all workflows.** — Not checked: the labels of the runner stand in the files of `.github/workflows/`, and no check searches them. The closing sign is a text search over the whole directory that names no other label.
- **The epic plan is checked against the rollout pitfalls before the epic merge.** — Not checked: the plan and the step are read by a person; nothing matches the two texts.
- **The production run mode is set in the image itself.** — `deploy/message-bus.Dockerfile:NODE_ENV` — the second stage: the image is also raised past the production stack, by a manual run and by debugging on the node.
- **The image carries every file its startup reads.** — `deploy/message-bus.Dockerfile:prisma` — the second stage takes the schema, the migrations and the storage client config: the receiver itself does not read them, while applying storage changes does, and without them it refuses on the first raise.
- **Images roll out by commit sha, not "latest".** — `.github/workflows/deploy.yml:IMAGE_TAG` — the node is raised by sha; the tag «latest» is left for a person.
- **The rollout keeps the last three image sha.** — `deploy/prune-images.sh:KEEP` — the rollback depth, the last three; an image tagged by sha is never dangling, and a cleanup of dangling ones does not touch it.
- **The build machine cleans up after itself.** — `.github/scripts/prune-builder.sh:MAX_SPACE` — carried out for the build cache alone. One script removes the cache nothing used for a day and everything above ten gigabytes. The cleanup step at the end of `.github/workflows/ci.yml` calls it, and so does `.github/workflows/deploy.yml`, once after both image builds and after a failed build too. Three parts of the article the tree does not hold, and all three are task RT-3264. No image build names its builder: the rollout declares `message-bus-builder` and still builds through the default one, as its build log prints. The rollout leaves its images tagged by sha on the build machine, and the selection by sha, `deploy/prune-images.sh`, runs on the node alone. The push set leaves its two images on the machine. The check workflow removes its two images by name.
- **A production breakage gets a record, not only a fix.** — Not checked: that production was down leaves no trace in the tree, and there is nothing to tie the fix to the record with. The records live in the intake, and the form is held by the rule `doc-style`.
- **A rollout edit runs before the merge, never "after".** — Not checked: a manual start of the rollout workflow on a branch leaves no trace in the tree, and the owner word about a postponed check lies outside the repository. It is held by this article and by the article about a manual run above.
- **The production description changes with the production stack.** — `.claude/rt-kit/project.sh:rt_docs_pair_for` — the pair «an edit and its document», guarded by `.claude/hooks/docs-guard.sh`.
- **A pipeline edit runs before the merge by a manual run.** — `.github/workflows/deploy.yml:workflow_dispatch` — it starts on any branch, while the rollout itself is nailed by a condition to the main one.
- **A PR is checked by the main branch's pipeline.** — `.github/workflows/ci.yml:pull_request` — the checks and the image builds go on this event; there is no rollout among them.
- **Which PRs wake the pipeline is named by the tree and sets the hand-in order.** — `.github/workflows/ci.yml:branches` — the trigger is narrowed to `main`: the single runner stands on the owner’s machine, and a PR into an epic branch would take a whole run for checks the push gate has already done there. What is lost by it is written in the comment next to the trigger.
- **A package the tree's applications install is released from a tip their suites passed.** — **Not checked by anything.** `.github/workflows/ci.yml` wakes only for a PR into `main`, so the main branch has no run of its own, and the workflows `publish*.yml` build a package and run no suite. What is compared is the run of a merged PR: `gh pr list --state merged --base main --json number,mergedAt,statusCheckRollup`, and a merged PR without a `SUCCESS` in that list has no green run. The suites are the end-to-end lines of `.claude/rt-kit/project.sh:rt_push_checks`, run on a clean copy of the tip. The article is held by the reading of whoever starts a release: no machine holds it and none is planned.
- **Production lagging main shows in the work queue audit.** — `tools/board-runs.mjs:deployLag` — the last successful rollout against the tip of the main branch; the workflow and the branch are named in `.claude/rt-kit/checks.json` by the key `deploy`. The line is printed by `tools/check-board.mjs`.
- **The migration chain runs from empty storage before the merge.** — `tools/check-schema-drift.mjs:prisma` — the shadow database is dropped and created anew, then the whole chain is applied by `migrate deploy`; the check stands in the push gate set as the line `node tools/check-schema-drift.mjs`.
- **Migration drift is measured on a shadow storage.** — `tools/check-schema-drift.mjs:SHADOW_SUFFIX` — a shadow database is created next to the working one; the gate and the PR pipeline `.github/workflows/ci.yml` call the same check; the rollout pipeline does not call it.
- **The schema audit is skipped only while storage is untouched.** — `tools/check-schema-drift.mjs:unavailable` — stands in the push gate set as the line `node tools/check-schema-drift.mjs`; the scenario SC-AK-822
- **A failed rollout shows in the audit apart from lag.** — `projects/agent-kit/assets/checks/board-runs.github.mjs:lastDeploy` — the rollout workflow is named by the key `deploy.workflow` in `.claude/rt-kit/checks.json`; the scenario SC-AK-824
- **The merge button and the manual run get their requirement at the host.** — **Not checked.** Nothing at the host stands before the merge button or the publishing run. The delivery guard demands only the heading «Оставшийся шаг» in a body passed by the opening call — `.claude/rt-kit/project.sh:RT_PULL_BODY_SECTION` — and that the requirement is named under it nothing reads.
- **A gate check that could not work refuses.** — **Not checked.** Telling «there is nowhere to check» from «the check is broken» can only be done by the check itself, each in its own way; there is no shared sign by which this would be judged from outside. What has piled up is fixed one check at a time.
