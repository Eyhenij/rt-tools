---
name: task-delivery-loop-run
kind: pattern
rule: task-delivery-loop
description: A pattern of the rule task-delivery-loop. Take it at each step of the loop of a task before the push. The ready-made calls: taking the task and the branch, the live check, the review rounds by a diff file, the commit as the machine account. The push and the PR — task-delivery-loop-ship.
---

# Ready commands for the task delivery loop

A pattern of the rule `task-delivery-loop`; the steps are numbered as there. `N` is the task number, `E` the epic
card, `<base>` the base of the branch: the previous branch of the chain, the epic branch or `main`, `<plan>` the
file `docs/tasks/RT-N-<slug>/plan.md`. Shell variables do not live from one call to the next, so every block sets the client and the token itself.
Closing, the push set, the push, the PR and the steps after the merge are in the pattern `task-delivery-loop-ship`.

Every call with the token starts with `test -s`: an empty or missing file would leave the variable empty,
and the client answers from the owner's account. A block of several calls makes them through `bot`, where
the check stands in each: one check on the first line would let the next lines run. Its «no machine token» is no empty answer.

## 2–3. The task and its branch

```bash
bot() { test -s ~/.config/rt-tools-bot-token || { echo 'no machine token' >&2; return 1; }; GH_TOKEN="$(cat ~/.config/rt-tools-bot-token)" /opt/homebrew/bin/gh "$@"; }
git fetch -q origin; git fetch -q origin main:main || git merge -q --ff-only origin/main   # the local main too
node tools/epic-table.mjs E
bot api "repos/Eyhenij/rt-tools/git/matching-refs/heads/RT-N-" --jq '.[].ref'
bot api "search/issues?q=repo:Eyhenij/rt-tools+is:pr+RT-N+in:title" --jq '.items[].number'
git branch --list 'RT-N-*'
```

The three last lines answer empty for an untaken task. Empty answers alone do not make it untaken:
a card in progress or a folder with a written plan is a start too.

Outside an epic the body comes from a file too. The only task of its grill is created by the count in
the draft; other work — by the owner's word. A card that already stands gets the line by the third call:

```bash
npm run task:new -- --single --title '<Что не так>' --label <label> --slug <slug> < <body file>
npm run task:new -- --outside-epic '<слово владельца>' --title '<Что не так>' \
    --label <label> --slug <slug> < <body file>
node tools/task-new-single.mjs N --slug <slug>
```

Then the branch and the card, as separate calls:

```bash
git checkout -b RT-N-<slug> origin/<base>
npm run -s task:move -- N in-progress
```

## 5–6. Stages and the live check

```bash
pnpm exec nx affected -t lint typecheck test --parallel --base=origin/<base>
RT_SUITES_BASE=origin/<base> bash tools/tests/run.sh   # the check scenarios the change reaches
RT_SUITES_BASE=origin/<base> bash projects/agent-kit/tests/run.sh   # the package suites the change reaches
node tools/check-file-size.mjs; node tools/check-doc-paths.mjs; node tools/check-specs.mjs
node tools/check-boolean-inputs.mjs; node tools/check-reuse.mjs; pnpm run check:unused
node tools/verify-ui-kit-v2-docs.cjs; pnpm run check:ngdoctor   # the kit's input tables, Angular Doctor
node tools/check-dupes.mjs   # before the commit of a round
```

The last four lines are the quick checks of the push set: the linter after an edit does not judge
`tools/` and texts. They run at every stage and again before the commit of a round.

End to end, the suites a change touches are the ones
`bash -c '. .claude/rt-kit/project.sh; rt_push_touched origin/<base> HEAD'` answers for: `auth` —
`apps/auth-example-e2e/`, `receiver` — `apps/message-bus-admin-e2e/`, `kit2` — each the kit edit
reaches. `everything` runs the whole set before the push and `show2` the showcase; neither demands a
test. The coverage guard judges the pushed head: a commit with the test is pushed before `gh pr create`.

The showcase frames have one road: `node tools/visual/visual-gate.mjs ui-kit-v2 --affected <base>`, the stories
the branch touched, the push set's own line; a PR into `main` too, and the whole set is shot by the daily run. A path
sample after the kit is compared with the whole path of a story file: one that names the folder of the copy takes all; `'ui-kit-v2/.*<sample>'` does not.

A heavy run goes alone and in the background: the two calls above, one after the other. The affected run outlasts a foreground call on a cold
cache, and the showcase frames fall with ECONNRESET beside the tests of the packages.

The live check runs in the pinned Chrome. If it does not hold the local tab, the same measurement is
made in the app's built-in browser, and the progress names it.

A stand of another copy may already hold the port. Who listens is asked first; a held port is taken by
the variables of the stand, not by stopping the neighbour:

```bash
lsof -nP -iTCP:6007 -sTCP:LISTEN; lsof -nP -iTCP:3310 -sTCP:LISTEN; lsof -nP -iTCP:4310 -sTCP:LISTEN; lsof -nP -iTCP:55432 -sTCP:LISTEN
pnpm run storybook:ui-kit-v2     # the showcase, port 6007
pnpm run serve:stand             # the receiver on 3310, the admin panel on 4310, the database on 55432;
                                 # E2E_API_PORT, E2E_ADMIN_PORT move them, E2E_DB_PORT — off another copy's database
```

## 4. The short plan of the light path

A plan of the light path holds what the engine asks for and no more:

```markdown
# План

**Task:** RT-N · **Branch:** RT-N-<slug>
**Путь:** лёгкий · <N> строк · API и вид не меняются
**Behaviour:** unchanged — <причина>

## Точки

- **A:** <как сейчас>
- **Эта задача доводит до:** <что увидит человек>
- **Признак:** <команда и ответ>

## След задачи

| Что | Где |
| --- | --- |
| Code (правится) | `<path>` |

## Решение

Решения нет: <причина словами>

## Этапы

### 1. <name>

- **Steps:**
    1. <step>
       Check: `<command>` → <expected>
```

«Решения нет» stands only where the change adds no code file, suite or symbol; otherwise the table of the
pattern `code-design-choose`. The words «API и вид не меняются» are dropped for a change outside the packages. Before the menu of
the approval the path is asked; its roles read the plan by `plan-read` and `goal-critic` the grill, `qa-engineer` runs `plan-run`, and the output of `node tools/task-flow-script.mjs plan-window` goes into the window word for word:

```bash
P=docs/tasks/RT-N-<slug>/plan.md; node tools/review-path.mjs --plan "$P"; node tools/review-path.mjs --roles "$P"   # the path and its reasons; none, or the roles
node tools/task-flow-script.mjs plan-check "$P"; node tools/task-flow-script.mjs plan-claims "$P"   # before the roles
```

## 7, 9. Review rounds

The path is asked first, then the diff goes to a file. Reviewers get the file and never run git:

```bash
node tools/review-path.mjs --base origin/<base>
git diff origin/<base>...HEAD > <scratchpad>/review-N.diff
node tools/check-coupling.mjs --base=origin/<base> > <scratchpad>/coupling-N.txt 2>&1
```

On the light path the round is `qa-engineer` and `goal-critic`, on the full path `product-strategist`
too. After the fixes of round one on the full path, with its tip and the number of serious findings:

```bash
node tools/review-path.mjs --round-two --base origin/<base> --serious <N> --since <tip of round one>
git diff <tip of round one>..HEAD > <scratchpad>/review-N-2.diff   # when it is due
```

Both stand before the merge of the base: after it the range carries another branch's content. Then the
copy is made ready by the first block of steps 9, 11–12 of the pattern `task-delivery-loop-ship`; `qa-engineer`
reads the diff first, and on its answer the call of `git-guard-push-ahead.sh` from that section starts beside
the other roles. The set waits for the round on a change of look and on a light plan whose diff is full.

Launched once, later rounds by `SendMessage`, each role gets this frame and its inputs, never your conclusions:

```text
Review <scratchpad>/review-N.diff (branch RT-N-<slug>). Do not run git, do not edit files.
Return findings with file:line, the failure scenario and a severity.
```

Beside the set the frame has one line more, and `product-strategist` gets the output of the signs:

```text
The push set runs in this copy: no builds, no nx, no snapshots, no browser, no writes into it. A single
scenario or a mutant goes in a temporary directory of your own, one at a time. A process is ended by its
number, never by a name.
```

`qa-engineer` also gets these lines, after the frame: the diff read by the whole command, nothing after it but `--part N` once per part:

```text
The plan: <plan>; the coupling against the base: <scratchpad>/coupling-N.txt.
node tools/task-flow-script.mjs plan-diff-read
```

`qa-engineer` gets the agreement, the lens `review` of `.claude/workflows/feature.js`, the plan and the coupling
for «Structure of the code»: the green set does not show it. The lens `structure` is the pipeline's, without a
diff. `product-strategist` gets the plan's points and their signs; `goal-critic` the owner's words from the grill
and the result, never the plan. The replies go to a scratchpad file as they come: the PR body takes their tables.

## 8, 9. Commit as the machine account

```bash
EM=317887029+rt-tools-dev@users.noreply.github.com
GIT_AUTHOR_NAME=rt-tools-dev GIT_AUTHOR_EMAIL=$EM GIT_COMMITTER_NAME=rt-tools-dev \
    GIT_COMMITTER_EMAIL=$EM git -c commit.gpgsign=false commit -q -F <message file>
```

The subject: `<type>(<scope>): <что изменилось> после первого круга ревью (RT-N)`; a round whose findings are
all written off leaves its commit by `--allow-empty`, the written-off findings in the body. The four variables
are written out, never packed into one. Why: `task-delivery-loop/pitfalls.md`, «Why the commands of the run pattern stand so».
