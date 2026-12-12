---
name: git-workflow-pr-body
kind: pattern
rule: git-workflow-hosting
description: Pattern of rule git-workflow-hosting. Load when the PR body is written or edited — the line Closes AB#<id>, the work item by --work-items, the reviewer by the opening call, the six sections of the body. Opening the PR itself — pattern git-workflow-pr.
---

# The PR body and the link to the work item

Pattern of the rule `git-workflow`. What must be true — the law
`docs/constitution/delivery.md`. Opening the PR, the draft and its state — pattern
`git-workflow-pr`. Cold part: `pitfalls.md` — every section below whole, with its code and reasons.

## When to use

- The body of a PR is written or rewritten — at the opening, after a merge into the branch, in
  the turn that lifts the draft.
- The reviewer or the work item is set on an already open PR.

## The PR is attached to the work item

The work item is linked by `--work-items <id>` of the opening call, and the body starts with the line `Closes AB#<id>`. `AB#` is the mention prefix of Azure Boards, whatever the task key of the tree; `<id>` is the number of the branch, copied rather than recalled. A tree that named the sample of the line in its profile, `RT_PULL_CLOSES_LINE`, gets the opening refused by the delivery guard without it.

## PR body sample

Six sections, and one order between them: the link line, what was done, the points, the goal, what confirms it, the remaining step. A section with nothing to say says so in words. The table of points comes from the reply of the role `product-strategist`, the table of the goal from the reply of the role `goal-critic`; both go in word for word.

## Common misses

A second work item on one PR no longer closes a task: two tasks in one branch roll back only together. Half a task that left by its own PR starts its body with `Часть AB#<id>` instead of `Closes`, and the item stays open.
