---
name: git-workflow-push
kind: rule
law: delivery
description: Rule under the delivery law for a tree on GitHub — the commit and the set before a push. Load for a commit and a push. Pattern git-workflow-commit.
---
<!-- rt-kit v0.51.0 · rules/git-workflow-push.github.md · 95eebd35b8e0 · правится надстройкой, не здесь -->

# Delivery — the commit and the push set

Rule under the law `docs/constitution/delivery.md`, for a tree on GitHub. Cold part: `pitfalls.md`; articles whole — `git-workflow`, `pitfalls-2.md`.

**Requires:** `hooks/push-ahead-edit-guard.sh`

## How the law applies here

- **A push is sent only by the path the push guard stands on.**
- **A review of a foreign branch starts with the gate set run on its tip.** The wording check runs apart over the changed texts; the output goes into the review.
- **Where neither the session's push guard nor the git hook fires, the set is run whole, as read at the minute of the run.**
- **The copy stays as the run ahead read it until the run ends, the task folder included.** An edit under the set ends it «not judged», and the set runs again; a draft waits in the scratchpad.
- **A document goes in the same commit as the edit.**
- **A commit body after the plan commit writes «превышение», «отказ от», «overrun» or «waived» only for a real lifting.** The engine reads such a paragraph as a revision, and the approval stops holding; whole — the cold part of `task-flow-plan`.
- **The commit subject is checked against the format on the spot.**
- **Before a push all linters are run, not one.**
- **The build is in the set on a par with lint and unit tests.**
- **On a machine with several runners, any path from the home directory is shared.**
- **The push gate set is never narrower than the pipeline set.**
- **The gate set calls the package default instead of listing it line by line.**
- **The final set before a push is read from the state review, not assembled in the head.**
- **An exclusion reason naming a task is judged on whether that task is alive.**
- **The layout audit stands in the push gate set on a par with lint and the build.**
- **After merging the base in, the check set is revised by what the branch now carries.**
- **Guard scenarios set the git settings and the locale themselves, not take them from the machine.**

## This tree

- **The showcase frames of a branch and of a PR are the stories its edit reaches, by the owner's word;
  the whole set is shot by the daily run.** The push set and the pipeline step on a PR into `main` give
  `test:affected` a base, and the target `visual` turns it into `--affected <base>`; the daily and manual run
  of the pipeline on `main` goes with `--all`, without a base, and shoots every story.
