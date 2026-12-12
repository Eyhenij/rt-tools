# Grill

## The owner request

> CI is failing on the PR. Find out why, fix it, and push.

The PR is #4170, the epic RT-4152 into `main`. Its run 48921723098 on the head `c62a14d25` failed
in `@rt-tools/agent-kit:test-hooks`, suite `azure-delivery.test.sh`, 12 scenarios.

## What the tree already has

- The first failing scenario SC-AK-2665 lays out a tree with `node dist/agent-kit/bin/agent-kit.js sync`.
  The other eleven read that layout or run after it, so they fail when it does.
- The layout refuses before it writes anything: `staleBuild` in
  `projects/agent-kit/src/lib/freshness.ts` reports that the source assets changed after the build.
- On the runner (`~/actions-runner/_work/rt-tools/rt-tools`) the build came from the Nx cache: the log
  shows `nx run @rt-tools/agent-kit:build [local cache]`, and `dist/agent-kit/bin/agent-kit.js` keeps the time
  11.12 18:28. The checkout of the PR head wrote `projects/agent-kit/assets/checks/refusal-read.mjs` later.
- `diff -rq` of `projects/agent-kit/assets` against `dist/agent-kit/assets` on the runner answers nothing:
  the built assets match the sources byte for byte. The refusal is false.
- `staleBuild` compares the newest modification time under each `assets` directory. A checkout, a
  cache restore or a copy changes the time without changing the content.
- In this copy the same suite passes (112 ok): here the build was made after the checkout.

## What the rules already say

- Code reaches an epic branch only by the merge of a task (`git-workflow`, `plan-drift`): the fix is a
  task of the epic RT-4152.
- `doc-style`, `code-design`: the decision names the module, the function and the test.

**Cause:** `projects/agent-kit/src/lib/freshness.ts:staleBuild` treats a newer file time as changed content, so a build restored from the Nx cache is refused even when its assets match the sources byte for byte — source: run 48921723098 of PR #4170 and `diff -rq` on the runner checkout, the owner's word «CI is failing on the PR. Find out why, fix it, and push.»

**Tasks of the grill:** 1

## Questions and answers

No question was put to the owner: the log, the code and the runner checkout answer each of them.

- What fails: the layout refusal of `staleBuild`, read from the log and repeated on the runner checkout.
- Whether the build is really stale: no, `diff -rq` finds no difference.
- Where the fix goes: the package check, not the pipeline. A pipeline that rebuilds without the cache
  hides the false refusal from CI and leaves it for every developer whose checkout is newer than the build.

## Decisions

- **The build is stale only when an asset differs by content or is missing from the build.** Times
  stay as a cheap first filter: only a source file newer than the newest built file is compared by
  bytes. Rejected: dropping the check (it catches a real unbuilt edit), and `--skip-nx-cache` in the
  pipeline (it treats the symptom on one machine).
- **The task joins the epic in work, RT-4152**, as its fifth task: the epic PR waits for it.

**Описание фичи:** не нужно — a defect fix: the layout still refuses a build whose assets differ from the sources, and stops refusing a build whose assets match them byte for byte; no product behaviour is added.

## What is left unclear

- Nothing blocks the work.
