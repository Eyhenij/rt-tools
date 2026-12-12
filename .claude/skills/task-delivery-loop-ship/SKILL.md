---
name: task-delivery-loop-ship
kind: pattern
rule: task-delivery-loop
description: A pattern of the rule task-delivery-loop. Take it at the end of the loop of a task. The ready-made calls: closing the copy, the push set, the push, the PR and the steps after the merge.
---

# Ready commands for the end of the task delivery loop

A pattern of the rule `task-delivery-loop`; the steps are numbered as there, the steps before the push are in
the pattern `task-delivery-loop-run`. `N` is the task number, `<base>` the base of the branch: the previous
branch of the chain, the epic branch or `main`, `<plan>` the file `docs/tasks/RT-N-<slug>/plan.md`. Shell
variables do not live from one call to the next, so every block sets the client and the token itself.

Every call with the token starts with `test -s`: an empty or missing file would leave the variable empty,
and the client answers from the owner's account. A block of several calls makes them through `bot`, where
the check stands in each: one check on the first line would let the next lines run. Its «no machine token» is no empty answer.

## 9, 11–12. Closing, the push set, the push

The copy is made ready first, with a round two and without one; the own showcase and stand are stopped:

```bash
/opt/homebrew/bin/gh pr list --head <base> --state merged   # a merged base: the next one down is taken
git fetch -q origin
EM=317887029+rt-tools-dev@users.noreply.github.com
GIT_AUTHOR_EMAIL=$EM GIT_COMMITTER_EMAIL=$EM \
    GIT_AUTHOR_NAME=rt-tools-dev GIT_COMMITTER_NAME=rt-tools-dev git merge --no-edit origin/<base> \
    || { git diff --name-only --diff-filter=U -- .claude/hooks | while IFS= read -r f; do git checkout --ours -- "$f"; done; false; }
node tools/check-specs.mjs; node tools/check-doc-paths.mjs
```

After the merge and the texts, by a call of its own: the pruning writes into the index, and after a conflict its
removals would leave in the commit of the merge. The same block asks the base again after the fixes of round two:

```bash
git fetch -q origin; git log --oneline HEAD..origin/<base>   # not empty: the base moved, the block above
test -e "$(git rev-parse --git-path MERGE_HEAD)" || node tools/archive-prune.mjs --apply   # its own commit
node tools/check-doc-paths.mjs   # after the pruning: a live text that linked a removed record
```

The address check follows the pruning: a plan or a companion that linked a removed record turns red only
there, and the link gives way to the decision in words in the pruning's own commit.

A merged base is seen by the list of merged PRs, not by `git ls-remote`; a re-signing amend goes by a call of
its own; the own showcase and stand stop before the run ahead. Why: the same section of
`task-delivery-loop/pitfalls.md`.

The heavy steps run ahead by a call of their own, in the background, on a clean copy. The output goes to a
log outside the working copy, named by the copy, and nothing stands after the set: the notice carries the
code of the last command of the call, and a tail after the set — even `echo "exit=$?"` — turns red into
«exit code 0». A log in the tree makes the copy dirty, and the set does not start:

```bash
bash .claude/hooks/git-guard-push-ahead.sh > "${TMPDIR:-/tmp}/push-ahead-$(basename "$PWD").log" 2>&1
```

A branch whose PR would not open gets the code 3 within seconds and no step: the lines «— …» of the log name
what to fix: code 3 is no verdict. A branch not going into a PR yet takes `--no-pr '<reason>'`; `task:archive` takes no such run.

The verdict is the code of the notice. The log says it in its last line `push ahead:`; on red the
lines after it name the red checks, and «not judged» (101) has the changed paths or the steps without
a mark right above it; 102 waits for `qa-engineer` on the plan:

```bash
awk '/^✗ (the copy changed|no mark on the head)/ || /^push ahead: (red|waiting)/ { on = 1 } on' "${TMPDIR:-/tmp}/push-ahead-$(basename "$PWD").log"
```

Beside a round that found something to fix the run is stopped before the first edit. Its pid stands in
the first line of the log; the step in flight gets up to half a minute to put down what it raised. An
ended run leaves its log with a number another process may hold by now, so the command asks whose it is.
The next run starts after the notice with 143: both write into one log, and a stand holds its port till then:

```bash
P="$(sed -n 's/^push ahead: base .*, pid \([0-9]*\)$/\1/p' "${TMPDIR:-/tmp}/push-ahead-$(basename "$PWD").log" | head -1)"
ps -p "${P:-0}" -o command= | grep -q 'git-guard-push-ahead' && kill -TERM "$P" || echo 'no run under this number'
```

A red here is fixed while the task folder still stands. On green the PR body is written whole by section 13, `goal-critic`
reads it, and the last commit takes the folder apart: the record is built from both, its refusals write nothing (rule
`archive-record`), and one refusal names every missing item: «Цена», «Отменено» in the progress by the commit of the last
round, «Чем подтверждено», «Оставшийся шаг» in the body.

```bash
npm run task:archive -- <body file> --title '[RT-N] <что сделано>'
```

The push is a separate call after the commit; the push guard reads the marks the run ahead left, and a
step without a mark runs at the push:

```bash
git push -u origin RT-N-<slug>
```

## 13. The PR

The PR opens by the body the record was built from, a file in the six sections of the pattern
`git-workflow-pr-body`: the `Closes #N` line, «Что сделано», «Точки», «Цель» that holds the table of the `goal-critic` reply word for word
(the delivery guard counts its rows, the record does not), «Чем подтверждено» with the path and its rounds,
«Оставшийся шаг» with all the work leaves outside itself: the record takes it from there.

The PR opens after the push has answered: two calls of one message run at once, and a refused push left a
PR on a head the host did not have. The opening call is typed as `gh pr create` itself, by its full path,
never through a variable such as `$GH`: the delivery guards and the rules gate read the command text, and a
variable hides the call from them — the PR then opens past every condition they hold. Reviewer, assignee and
labels go in the same call; the labels are read from the card inside the call, a guessed one fails it. A PR
into `main` adds `--draft`: the pipeline wakes for it. One into any other base, the epic branch or the
previous branch of a chain, opens ready, without `--draft`: the pipeline does not wake for it, and the
delivery guard refuses a draft there.

```bash
test -s ~/.config/rt-tools-bot-token && GH_TOKEN="$(cat ~/.config/rt-tools-bot-token)" \
    /opt/homebrew/bin/gh pr create --title '[RT-N] <что сделано>' \
    --base <base> --head RT-N-<slug> --body-file <body file> --reviewer Eyhenij --assignee rt-tools-dev \
    --label "$(GH_TOKEN="$(cat ~/.config/rt-tools-bot-token)" /opt/homebrew/bin/gh api repos/Eyhenij/rt-tools/issues/N --jq '[.labels[].name] | join(",")')" --draft   # --draft into main only
```

The `$(…)` in this call, as in every call with the token here, may raise a permission prompt. Before the
owner leaves for the night the form is checked by the pattern `autonomous-work-run`; a form that asks needs
the owner's permission rule, and without it the PR waits for the morning.

The state is reread from the host right after: the author must be `rt-tools-dev`, and a reviewer,
an assignee or a label the call did not set is added by REST:

```bash
bot() { test -s ~/.config/rt-tools-bot-token || { echo 'no machine token' >&2; return 1; }; GH_TOKEN="$(cat ~/.config/rt-tools-bot-token)" /opt/homebrew/bin/gh "$@"; }
bot api repos/Eyhenij/rt-tools/pulls/<pr> --jq '{author: .user.login, reviewers: [.requested_reviewers[].login], assignees: [.assignees[].login], labels: [.labels[].name]}'
bot api repos/Eyhenij/rt-tools/issues/N --jq '.labels[].name' | while IFS= read -r L; do bot api -X POST repos/Eyhenij/rt-tools/issues/<pr>/labels -f "labels[]=$L" >/dev/null; done
bot api -X POST repos/Eyhenij/rt-tools/pulls/<pr>/requested_reviewers -f 'reviewers[]=Eyhenij'
npm run -s task:move -- N in-review
```

A draft into `main` is lifted on the green run of its tip, in the turn that hands it over. The run of `ci.yml`
on the PR's head, read anew each round, is watched in the background, not by `gh run watch`: under the machine
token it ended with code 1 while queued. No token, a refused request, an hour with no run or red: code 1.

```bash
test -s ~/.config/rt-tools-bot-token || exit 1; T="$(cat ~/.config/rt-tools-bot-token)"; G=/opt/homebrew/bin/gh; n=0
until { H="$(GH_TOKEN=$T $G pr view <pr> --json headRefOid --jq .headRefOid)" && R="$(GH_TOKEN=$T $G api "repos/Eyhenij/rt-tools/actions/runs?head_sha=$H" --jq '[.workflow_runs[] | select(.path == ".github/workflows/ci.yml")][0] | "\(.status) \(.conclusion)"')"; } || exit 1; [ "${R%% *}" = completed ]; do n=$((n + 1)); [ "$n" -lt 120 ] || exit 1; sleep 30; done; echo "$R"; [ "$R" = 'completed success' ]
```

On «completed success» alone the draft is lifted, by the call typed in full: the delivery guards read
`gh pr ready` in the command text. `test -s ~/.config/rt-tools-bot-token && GH_TOKEN="$(cat ~/.config/rt-tools-bot-token)" /opt/homebrew/bin/gh pr ready <pr>`

## After the merge

```bash
bot() { test -s ~/.config/rt-tools-bot-token || { echo 'no machine token' >&2; return 1; }; GH_TOKEN="$(cat ~/.config/rt-tools-bot-token)" /opt/homebrew/bin/gh "$@"; }
git fetch -q origin; git fetch -q origin main:main || git merge -q --ff-only origin/main
bot api repos/Eyhenij/rt-tools/pulls/<pr> --jq '{merged, merged_at}'
bot api repos/Eyhenij/rt-tools/issues/N --jq .state
npm run -s check:board
node tools/task-rework.mjs RT-N                    # the lines of the first round, the files outside the footprint
```

The numbers of the task go into the archive record. The milestone of an epic is judged after the kit release
by `node tools/task-rework.mjs --since=<the release tag>` on the twentieth merge after it: the report takes every
merge after the tag, so the release opens a card for that run.
