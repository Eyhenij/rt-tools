# kit-approval — where it is carried out

The names and bindings of this tree next to the rule `SKILL.md`.

## Where it lives

- **the check** — `tools/check-kit-approval.mjs` — the branch against origin/main, or `--publish <kit>`
- **the push** — `.claude/rt-kit/project.sh:rt_push_checks` — the check stands in the push set
- **the PR and the release** — `.claude/hooks/kit-approval-guard.sh` — opening a PR and starting either kit release
- **the scenarios** — `tools/tests/check-kit-approval.test.sh`; the guard at night — `tools/tests/kit-approval-guard.test.sh`
- **at night** — while an autonomous session runs, the guard refuses the PR instead of opening the window. It reads the line «Автономно до:» of the newest morning list itself. A night declared by words it asks of `.claude/hooks/night-call.sh:rt_night_call`
- **where the owner's words are confirmed** — the permission window of `.claude/hooks/kit-approval-guard.sh` on `gh pr create`; the quotes come from `tools/check-kit-approval.mjs --quotes`
- **who answers for a kit edit** — `tools/check-kit-approval.mjs:answerersOf`, judged by `judgeBranch`. Every commit that touched a visible kit file answers by the record of its task. A merged PR names it by `[RT-<number>]`, a commit of an earlier branch of a chain by a closing `(RT-<number>)`. A merge with no record behind it is taken apart by its own commits: an epic into main, the epic branch into a task. The branch record answers for its own commits, for commits naming no task and for a file only main's merge touched. A task record is read from the live task folder first, then from the archive, then from its history: a record lives there a week, and a release may come later. A record pruned by its term and one taken back with its work look alike in the history, and the check takes both. `--quotes` gives the quotes of exactly these records.

## Where the articles are carried out

- **A visible kit edit starts in Figma, not in code.** — **Not checked by anything.** The order of the work leaves no trace a machine reads; the mockup line of the record with its Figma link is the only sign.
- **The owner is asked for the approval, and only their answer is written down.** — `tools/check-kit-approval.mjs:quotesLine` — both quotes go into the window on opening the PR, and the owner allows or forbids it; the push set demands only the record, it has no window.
- **The code is written after the mockup approval, and every state is shown in the showcase.** — **Not checked by anything.** The state contract of the showcase is held by the rule `rt-tools-storybook`.
- **The showcase matches the mockup at 100%, and that is measured, not looked at.** — `tools/check-kit-approval.mjs:faultsOf` — the match line is demanded at N of N, and N above zero.
- **The 100% is a match of numbers, and the overlay is the picture beside it.** — `tools/kit-match.mjs:compareNumbers` for the numbers, `tools/kit-match.mjs:overlay` for the frame of the divergence.
- **The whole block of components is compared at once, not one component by one.** — **Not checked by anything.** The overlay is made by the executor; the check sees only the approval it ends with.
- **A redrawn page is built in the showcase whole and compared by overlay with its mockup.** — **Not checked by anything.** The page story is held by the rule `rt-tools-storybook`, the overlay by the executor.
- **The showcase is shown to the owner and approved by a second answer.** — `tools/check-kit-approval.mjs:faultsOf` — the showcase line is demanded apart from the mockup line.
- **A kit file edited without a change of look is judged by the executor, and the plan carries the judgement.** — `tools/check-kit-approval.mjs:faultsOf` — the no-look line stands in for the mockup, the match and the showcase lines; `tools/check-kit-approval.mjs:quotesLine` puts its quote into the owner's window on `gh pr create`. That the plan named the file, and that the quote is of that plan, is read by nobody.
- **A branch with no kit edits of its own writes no approval line.** — `tools/check-kit-approval.mjs:answerersOf` — a file brought by a merge answers by the record of its own task. **Not checked:** that a branch with no kit edit carries no line.
- **The push, the PR and the release go only after the approvals the record demands.** — `tools/check-kit-approval.mjs:isVisibleKitFile` — what counts as a visible edit; the calls are held by `.claude/rt-kit/project.sh:rt_push_checks` and `.claude/hooks/kit-approval-guard.sh`.
