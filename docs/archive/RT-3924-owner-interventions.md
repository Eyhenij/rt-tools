# RT-3924 — Вмешательства владельца на влитый PR считает команда owner:pr

Задача RT-3924, запись от 2026-12-05. Прежний адрес: `docs/tasks/RT-3924-owner-interventions/`.

## The owner request

> Да, завести задачу

The answer to the question «Заводим задачу, чтобы перенести скрипт замера в дерево командой?». The
measurement is step 0 of the draft `docs/plans/agent-kit-v2-design.md` («Baseline, step 0»): the
extraction and the counting of the owner's interventions, kept as a command and run once on the
sessions of product work, with the sessions that reworked the harness set apart.

## Questions and answers

Every question is closed by assumption: the owner took the recommended option in each of the last
four menus of the session, so the decisions are not theirs to repeat (pattern `task-flow-start`, two
answers «recommended» in a row).

**Does the task change the application's behaviour**
Question closed by assumption: no — a tool under `tools/` and one script in `package.json`.

**Does it need an edit of a law or a rule**
Question closed by assumption: no.

**One task or several**
Question closed by assumption: one.

**What is not part of the task**
Question closed by assumption: labelling by a model (the command reads labels from a file the caller
gives), counting guard refusals (their source is unreliable today), any step of the draft after 0.

**What will show that the task is closed**
Question closed by assumption: `pnpm run session:owner` over the period from 10 November 2026 prints
the table of the draft's «Baseline, step 0» — the same session counts, PRs, Esc and repeated
approvals per PR — and, given the labels file, the same interventions and wrong results per PR; it
prints no text of a message.

**Is there a sample the approach is taken from**
Question closed by assumption: `tools/session-time.mjs` — reading the journals, arguments, refusals.

**Где живёт замер вмешательств владельца на влитый PR (RT-3924)?**
Options: «Расширить owner-nudges (Recommended)» — a new mode of the package check, its reading of
the records already exists, the measure reaches every tree with the package; «Отдельная утилита
дерева» — `tools/owner-interventions.mjs`, faster, a third counter of the owner, this tree only.
Answer: «Расширить owner-nudges (Recommended)». Asked after the plan's roles found
`tools/owner-nudges.mjs` and `tools/owner-touches.mjs`, which the exploration had missed.

**Считать META (владелец сам поручает работу над обвязкой) вмешательством?**
Options: «Не вмешательство (Recommended)» — the measure is of the agent's behaviour, a new
baseline (product 2.20); «Вмешательство» — a deferred cost of supervision, the baseline of the draft
(product 2.32). Answer: «Не вмешательство (Recommended)».

## Решения разбора

- **The labels of the baseline enter the tree without text** — `sid`, `ts`, `code` only: the
  numbers 2.3 and 0.48 rest on them, and the scratchpad they lived in is cleared by a reboot.
- **The baseline is cut at 3 December** — the sessions of 4 December, this one included, are still
  being written. The numbers of the draft are recounted on the cut.
- **Labelling by a model stays outside the command** — the command extracts the records for
  labelling and reads the labels back; running a model is not a measure of the package.

- **Session kinds are told apart by the share of edits** — a session with at least 30% of its file
  edits in the rules package, `.claude/`, the laws or the tree's checks is harness work; task
  folders and plans count for neither side. Rejected: telling by branch name — a product epic's
  branch can carry harness work.
- **Merged PRs come from git history, not from the hosting** — the hosting client needs an
  interactive sign-in on this machine. Rejected: the hosting API.

## What is left unclear

- Whether the period's PRs of sessions outside these journals (183 of 269) can be tied to a
  journal at all; it does not block the baseline, which is stated over the measured part.

## Решения по ходу

- **The draft of v2 enters the tree with this branch** — it was an untracked file of the main
  checkout, and stage 2 edits it. Affected stage of the plan: 2.

- **The scenarios take SC-AK-2260…2264, not the next free number** — the live branch RT-3871 took
  2231…2238 while this plan was written; `spec-next-id` names the next free number only at the
  moment it runs. Affected stage of the plan: 1.
- **`META` is not an intervention** — it is the owner ordering work on the harness, not correcting
  the agent; decided by the owner by menu; the draft's hand count included it, the recount states the difference. Affected stage
  of the plan: 2.

- **git gets the bounds of the window as UTC moments, not as days** — `git log --since 2026-11-10`
  reads the day at the current hour of the local zone, so the set of PRs would depend on the hour
  of the run; the bounds come from `windowOf` as `@<seconds>`, and the code keeps the committer
  date check. Found by `product-strategist` on the plan. Affected stage of the plan: 1.
- **A label row outside the window is neither in the window nor «without a record»** — 34 rows of
  the frozen file are from 4 December, after the cut-off; «without a record» names only a row
  inside the window that matches no entry, as the sample line of the plan shows. Found by
  `goal-critic` on the plan. Affected stage of the plan: 1.
- **Every check of the plan keeps its command, and its expected result loses the backticks** — the
  plan wrote each expected result in backticks, `= 5`, and the engine reads a backticked result as
  one exact line, so `= 5` waits for the line «= 5» and no step can match; `plan-check` takes the
  form as known, and `plan-red` saw red for that reason too. The command of each step stays as
  approved. Affected stages of the plan: 1, 2.

- **Check of step 1.1 replaced:** `set -o pipefail; grep -o 'SC-AK-226[0-4]' docs/specs/agent-kit/turn-guards/flow-script/metric/scenarios.md | sort -u | wc -l` → = 5
- **Check of step 1.2 replaced:** `set -o pipefail; grep -oE 'ownerEventOf|sessionKindOf|mergedPrs|readLabels|measurePerPr|perPrLines' docs/specs/agent-kit/turn-guards/flow-script/metric/implementation.md | sort -u | wc -l` → = 6
- **Check of step 1.3 replaced:** `node projects/agent-kit/assets/checks/owner-nudges.mjs --per-pr --since 2026-11-10 --until 2026-12-03 --harness .claude/,docs/constitution/,tools/,projects/agent-kit/,docs/specs/agent-kit/` → /^coverage: \d+ of \d+ merged PRs tied to a session$/
- **Check of step 1.4 replaced:** `set -o pipefail; grep -o 'SC-AK-226[0-4]' projects/agent-kit/tests/owner-nudges.test.sh | sort -u | wc -l` → = 5
- **Check of step 2.1 replaced:** `grep -c '"owner:pr"' package.json` → = 1
- **Check of step 2.2 replaced:** `grep -c 'per-pr' tools/owner-nudges.mjs` → >= 1
- **Check of step 2.3 replaced:** `awk -F'\t' 'END{print NR-1}' docs/plans/agent-kit-v2-baseline-labels.tsv` → = 734
- **Check of step 2.4 replaced:** `pnpm run -s owner:pr -- --since 2026-11-10 --until 2026-12-03 --labels docs/plans/agent-kit-v2-baseline-labels.tsv` → /^labels: 734 rows, \d+ in the window, 0 without a record/
- **Check of step 2.5 replaced:** `grep -cE '^\| (product|harness) (sessions|PRs|interventions|wrong|Esc|approved) ' docs/tasks/RT-3924-owner-interventions/progress.md` → = 12
- **Check of step 2.6 replaced:** `grep -c 'owner:pr -- --since 2026-11-10 --until 2026-12-03 --labels docs/plans/agent-kit-v2-baseline-labels.tsv' docs/plans/agent-kit-v2-design.md` → >= 1

- **Превышение новых файлов кода: 1 против 0, `projects/agent-kit/assets/checks/owner-per-pr.mjs`, 299 строк** —
  the extract, the bounds of git as moments, the separator of pnpm and the fixes of both rounds were
  not in the count of the plan, and the measure moved to a module of its own by the size limit;
  `owner-nudges.mjs` itself grew by 16 lines. Affected stage of the plan: 1.
- **Превышение `projects/agent-kit/tests/owner-nudges.test.sh` 175 → 320 строк, план давал плюс 110** —
  the cases of the fixes of both rounds. Affected stage of the plan: 1.
- **Превышение спеки `docs/specs/agent-kit/turn-guards/flow-script/metric/`: 219 → 344 строк, план давал плюс 80** —
  the rules, the contract and the scenarios of the fixes of both rounds, and the bindings moved to
  `owner-per-pr.mjs`. Affected stage of the plan: 1.
- **Файл добавлен:** `.claude/rt-kit/assignments.md` — the row of this copy, which the task flow asks for when the task is taken.
- **Файл добавлен:** `docs/specs/agent-kit/turn-guards/flow-script/metric/spec.md` — the spec of the footprint row, named by its folder in the plan; a folder names no file for the check of the plan.
- **Файл добавлен:** `docs/specs/agent-kit/turn-guards/flow-script/metric/scenarios.md` — the scenarios SC-AK-2260…2264 of step 1.1, in the same folder.
- **Файл добавлен:** `docs/specs/agent-kit/turn-guards/flow-script/metric/implementation.md` — the bindings of step 1.2, in the same folder.
- **Файл добавлен:** `package.json` — the script `owner:pr` of step 2.1; the plan named the file without a folder.
- **Файл добавлен:** `projects/agent-kit/assets/checks/owner-per-pr.mjs` — the measure per PR moved out of `owner-nudges.mjs` by the size limit of code.
- **Файл добавлен:** `tools/owner-per-pr.mjs` — the laid-out copy of the new module.
- **Файл добавлен:** `.prettierignore` — the laid-out copy hides from the formatter, as every laid-out file does.
- **Файл добавлен:** `tools/doc-paths-allowlist.json` — an address of a local incident record that came with the merge of `main`, entered like the earlier ones of that directory.
- **Отказ от одного модуля: мера на PR живёт в `projects/agent-kit/assets/checks/owner-per-pr.mjs`** —
  with both rounds `owner-nudges.mjs` grew to 688 lines past the limit of 500 for code, and the
  check of size asks to split it. The new module holds the measure and its command line;
  `owner-nudges.mjs` loads it for `--per-pr` the way it already loads `flow-forecast.mjs`, so the mode
  of the plan stays. `projects/agent-kit/assets/checks/owner-per-pr.mjs` исходящие 0 → 1 (`owner-nudges.mjs`:
  the reader of the entries of the window); `projects/agent-kit/assets/checks/owner-nudges.mjs` исходящие 3 → 3.
  The laid-out copy `tools/owner-per-pr.mjs` joins `.prettierignore`. Affected stage of the plan: 1.
- **Отказ от мест в `owner-nudges.mjs`: `projects/agent-kit/assets/checks/owner-nudges.mjs:ownerEventOf`, `projects/agent-kit/assets/checks/owner-nudges.mjs:sessionKindOf`, `projects/agent-kit/assets/checks/owner-nudges.mjs:mergedPrs`, `projects/agent-kit/assets/checks/owner-nudges.mjs:readLabels`, `projects/agent-kit/assets/checks/owner-nudges.mjs:measurePerPr`, `projects/agent-kit/assets/checks/owner-nudges.mjs:perPrLines`** —
  the six functions of the plan moved whole to `projects/agent-kit/assets/checks/owner-per-pr.mjs` by
  the size limit of code; the mode `--per-pr` of `owner-nudges.mjs` calls them there. Affected stage of the plan: 1.
- **Превышение связей: `projects/agent-kit/assets/checks/owner-per-pr.mjs` outgoing 0 → 1** — the new
  module reads the entries of the window through `owner-nudges.mjs` instead of a second copy of that
  reader. Affected stage of the plan: 1.
- **The counter skips a bare `--`** — pnpm 11 hands the separator of `pnpm run owner:pr -- …` to
  the script as it is, and step 2.4 got exit 2. Affected stage of the plan: 2.

- **Round one of the review: what was fixed** — the approval is read from the chosen answer, not the
  question, and «не одобряю» approves nothing (`product-strategist`, `qa-engineer`); the Esc a refused
  call writes right after it is no second Esc (`qa-engineer`); the extract is refused inside the tree by
  any case of letters and through a link; a labels file that is missing, with a moment that is no date
  or with one record labelled twice exits 2; an unreadable history exits 2 instead of `0 of 0`; git
  leaves the stash out and filters by the window instead of stopping at the first older commit;
  `NotebookEdit` counts as an edit; eight exports nobody imports are module-private again; the
  comment of `measurePerPr` names the entries of the window; the copy is laid out again. «Baseline,
  step 0» of the draft says it reproduces only on the owner's machine while the records stand, and that
  the product row rests on 2 sessions (`goal-critic`, `product-strategist`).
- **Round one of the review: what was written off** — «approved again» counts a key, not a subject: the
  spec and the draft name it a heuristic, and the plan asked for this rule. A copy of a subject with a
  fresh date inside the window (a cherry-pick of a PR merged earlier): none in the window, and the
  rule of the plan takes the earliest commit of the window. A session whose edits go through a shell or
  a subagent is talk, and a talk session can take a PR: the plan chose edits of the tools as the sign,
  and in the window none of the 7 PRs of talk sessions had another session on its key. The reader of
  owner events repeats words of `record-count.mjs` and of the engine's approval reader: the plan's row
  of dependencies kept the module's own reader, a shared one would add a link the plan did not count,
  and the parts that diverged (the edit tools, negation) were brought in line here.
- **Not done here: a frozen copy of the joined sessions** — the per-session table (`sid`, kind, PRs,
  Esc, refused, approved again) beside the labels would make the baseline rerun after the records are
  gone. The plan took the session records as the input; this is the task RT-3931.
- **Round two of the review: what was fixed** — the pair of a refused call and its Esc ends at a turn
  of the agent or a typed word, so a later Esc counts (`goal-critic`, `product-strategist`,
  `qa-engineer`); the extract is refused through a link whose target is missing, is written after the
  measure, and a folder that does not exist exits 2; the root of the path keeps the first letter of
  a name; an answer is read by its clauses, so «Неодобряю», «I don't approve» approve nothing and «Одобряю
  RT-1, но не одобряю RT-2» approves RT-1; one record labelled by two prefixes is refused; a folder in
  place of the labels file exits 2; the stash and `NotebookEdit` have their cases. The numbers of the
  baseline did not move.
- **Round two of the review: what was written off** — an old git without `--since-as-filter` is
  reported as an unreadable history: git of this machine is 2.56, and the message names the command
  that failed. A walk of git with commit dates out of order has no case: `--since-as-filter` is the
  option made for it, and a test of the walk would test git.
- **The reading of the move into `owner-per-pr.mjs`: what was written off** — `qa-engineer` found no
  finding of medium severity and three low ones, none in the data of the window and none moving a
  number: a full stop does not split the clauses of an answer; a refused call followed only by tool
  results or system entries keeps the pair with a later Esc, while after a refusal the agent either
  takes a turn or stops; a loop of links on the extract path ends with a stack trace instead of exit
  2, and nothing is written.
- **Цена:** the plan was approved four times: the first approval was written from a session outside
  this copy, then a night waited for the check of root files (RT-3939), then the plan commit took the
  number of the test's links by the owner's word, and the comparison of the result named two more
  lines. The checks of the plan were replaced because the plan wrote the expected results in
  backticks; two review rounds found five errors of counting, two of them repeated from the hand count.
- **Отменено:** nothing of the plan; the frozen table of sessions went to RT-3931.

## Recount of «Baseline, step 0»

The new numbers are those of `pnpm run -s owner:pr -- --since 2026-11-10 --until 2026-12-03 --labels docs/plans/agent-kit-v2-baseline-labels.tsv`.
Each difference is split into steps, each measured by the same command with one input changed:
the old prefixes `projects/agent-kit,.claude,docs/constitution,tools/check,docs/plans/agent-kit` up
to the moment of the hand count, 4 December 10:35 UTC (the join and the label rule of this task);
then the cut-off of 3 December; then the new prefixes. In the cut-off 269 merged PRs become 260.

| Number | Old | New | Reason |
| --- | ---: | ---: | --- |
| product sessions | 6 | 2 | the record of one product session without a PR was deleted after the hand count (5); the cut-off drops a session of 4 December (4); `tools/` and `docs/specs/agent-kit/` move two sessions to harness (2) |
| product PRs | 25 | 16 | the hand count counted a PR in every session that held its key, the join gives it to one (24); the cut-off drops none (24); the prefixes move 8 PRs to harness sessions (16) |
| product interventions | 2.3 | 2.06 | `META` is not counted, the owner's decision, with the join (2.29); the cut-off (2.13); the prefixes (2.06) |
| product wrong | 0.48 | 0.44 | the join (0.50); the cut-off (0.46); the prefixes (0.44) |
| product Esc | 0.6 | 0.44 | an error of the hand count, repeated by the first version of this command: a refused call writes an Esc right after it, and both were counted; with it the join (0.33); the cut-off (0.33); the prefixes (0.44) |
| product approved again | 1.9 | 0.75 | two errors of the hand count, the second one repeated by the first version of this command: every mention of a key in one answer was an approval, and the words of the question made an answer approving, a refusal included (0.50); the cut-off (0.50); the prefixes (0.75) |
| harness sessions | 9 | 9 | the same count, not the same sessions: the cut-off drops two of 3 and 4 December (7); the prefixes add two (9) |
| harness PRs | 43 | 47 | the join (39); the cut-off drops none (39); the prefixes add 8 (47) |
| harness interventions | 5.8 | 4.94 | `META` is not counted, with the join (5.92: the denominator falls more than the count); the cut-off (5.49); the prefixes (4.94) |
| harness wrong | 1.05 | 0.91 | the join (1.15); the cut-off (1.00); the prefixes (0.91) |
| harness Esc | 1.8 | 1.11 | the same error of the Esc after a refused call, with the join (1.36); the cut-off (1.31); the prefixes (1.11) |
| harness approved again | 2.1 | 0.26 | the same two errors of the hand count (0.33); the cut-off (0.31); the prefixes (0.26) |

## Цитаты из разбора и хода работы

- **Next step:** two review rounds closed, `main` merged on 4 December; the push set waits for the
  check of the branch by its plan: it cannot name a file at the root of the tree (`package.json`,
  `.prettierignore`), the defect of RT-3939, and it refuses two edits made inside the last merge
  (`tools/doc-paths-allowlist.json`, `tools/owner-per-pr.mjs`). After those: the roles read the lines
  «Файл добавлен», the owner approves them in `plan-window`, the set, the folder taken apart, the PR

## Одобрение плана

«Одобряю план RT-3924»

## Чем подтверждено

- `bash projects/agent-kit/tests/owner-nudges.test.sh`: 85 ok, 0 провалов, в том числе SC-AK-2260…2264.
- Живой прогон на записях сессий дерева: строки выше. Та же команда со старыми префиксами до момента ручного подсчёта даёт 269 PR и 2.29 вмешательства на продуктовый PR — правило повторяет ручной подсчёт там, где входы те же.
- Выгрузка в дерево (прямой путь, другой регистр, ссылка, висячая ссылка) — код 2, файл в дереве не появляется.
- Путь ревью полный, два круга: `qa-engineer`, `goal-critic`, `product-strategist`; второй круг по риску — 3 серьёзные находки первого. Сверка итога с планом: `match`.
- Набор перед push: зелёный («the set is green, the push passes from the marks»). Сквозной набор админки гонялся на своих портах стенда: порты из окружения сессии заняты базой другой копии.

## Оставшийся шаг

Ничего.
