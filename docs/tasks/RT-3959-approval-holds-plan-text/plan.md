# План

**Task:** RT-3959 · **Branch:** RT-3959-approval-holds-plan-text
**Draft:** `docs/specs/agent-kit/proposed/plan-approval-once/`
**Behaviour:** changes

## Points

- **A:** отметку одобрения `.git/rt-kit/approval/<branch>.json` держит отпечаток действующего плана
  (`plan-text.mjs:effectivePlan`) и отпечаток разбора. Каждая строка хода работы, которой требуют правила,
  снимает отметку: замена проверки шага, «превышение», «отказ от», «Файл добавлен», те же слова в тексте
  коммита. Снимает её и правка grill.md, и расхождение разбора на диске с историей (`runPlanRed` читает разбор
  с диска, `currentOf` — из истории после разбора папки). `records.mjs:approvalFault` при каждом вызове ищет
  запись сессии с ответом: удалённая запись или убранная рабочая копия тоже снимают отметку. Правку plan.md
  после первого коммита движок не читает вовсе: все читатели берут текст из коммита, который план добавил.
  План RT-3942 одобрен 8 раз.
- **This task reaches:** одобрение снимает только правка plan.md. Ход работы, коммиты, перебазирование,
  разбор, новая сессия и сжатие записи отметку не трогают. Правленый и закоммиченный plan.md просит одно
  новое окно, и все читатели плана — шаги, ход работы, след, решение, готовность — читают его новый текст.
  Отметка, выданная до выпуска, держится, пока текст плана тот же. Владелец увидит это после выпуска эпика,
  до выпуска — по наборам пакета.
- **Sign:** `bash projects/agent-kit/tests/approval-holds.test.sh` кончается строкой «0 провалов» и держит
  случаи SC-AK-2322…SC-AK-2326, SC-AK-2329, SC-AK-2330; случаи SC-AK-2327 и SC-AK-2328 зелёные в `plan-proof`
  и `plan-drift`; наборы `plan-claims`, `task-flow-script-steps`, `flow-plan-forms`, `task-flow-script`,
  `flow-approval`, `flow-stage`, `checks-board-folders` остаются зелёными.
- **Milestone G of the epic:** за 7 дней после выпуска не больше одного окна одобрения на задачу и ни одной
  серии больше трёх отказов `plan-drift-stop` подряд (`docs/plans/plan-approval-once.md`, эпик RT-3958).
  Задача снимает главную причину повторных окон; измерение остаётся работой RT-3962.
- **Metric:** окна одобрения на задачу, снижение. Исходное значение: 115 окон за 14.11–05.12.2026, один план
  одобрен 8 раз. Измерение по записям сессий — команда в плане RT-3962.

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | Два понятия вместо одного «коммита плана»: **начало работы** — коммит, который добавил plan.md (`git.addedBy`, как сейчас): на его дереве `plan-red` запускает проверки красными, от него считаются коммиты работы и тронутые файлы; **текст плана** — plan.md последнего коммита ветки, который добавил или изменил его, кроме коммита, который разбирает папку. `projects/agent-kit/assets/task-flow/source/git.mjs:lastChangedBy` — новый метод: sha этого последнего коммита. `projects/agent-kit/assets/task-flow/source/plan-text.mjs:planTextAt` — `{ base, sha, text, hash, edited }`: `base` — начало работы, `sha` — `lastChangedBy`, `text` — plan.md коммита `sha`, `hash` — `planHash(text)`, `edited` — рабочий plan.md после нормализации `planHash` (без `\r` и пробелов в конце строк) отличается от `text`. `projects/agent-kit/assets/task-flow/source/plan-text.mjs:planOf` строит действующий план от `planTextAt.text`; `currentOf` удаляется: после правки у него нет вызовов. `projects/agent-kit/assets/checks/flow-step.mjs:planOfBranch` — `sha` остаётся началом работы, `text` берётся из `lastChangedBy`, особый случай `legacyBranches` снят: ветка до движка получает тот же последний текст. `projects/agent-kit/assets/checks/flow-step.mjs:changedSincePlan` — plan.md сравнивается с текстом `lastChangedBy`, grill.md снят из замороженных файлов, остальные файлы папки — с началом работы, как сейчас. `projects/agent-kit/assets/task-flow/measure/plan.mjs:approved`, `projects/agent-kit/assets/task-flow/measure/progress.mjs:mirrors`, `projects/agent-kit/assets/task-flow/measure/footprint.mjs:touched`, `projects/agent-kit/assets/task-flow/measure/design.mjs:held` — текст плана из `lastChangedBy`, точка отсчёта работы — `addedBy`. `projects/agent-kit/assets/checks/flow-guard-run.mjs:committed` — отдаёт текст `lastChangedBy` вместо коммита с `--diff-filter=A`; `projects/agent-kit/assets/checks/flow-guard-run.mjs:approvalFault` — новая подпись вызова. `projects/agent-kit/assets/task-flow/source/records.mjs:approvalFault` — принимает отметку и задачу и проверяет форму отметки (ответ, место ответа, путь плана) и `fingerprintFault`: новая отметка держится при `planSha256 === planTextAt.hash` и `!edited`, коммит плана не сравнивается; старая отметка с отпечатком или из списка — при тексте `lastChangedBy`, равном тексту её коммита `mark.plan`, и `!edited`; параметр `records` снят. `projects/agent-kit/assets/checks/flow-plan.mjs:runPlanRed` — запускает проверки текста плана на дереве начала работы; при `edited` отказывает с ходом «закоммить правку плана»; сверяет запись сессии и ответ окна при записи; повтор для той же отметки узнаёт по `hash`, не по sha; пишет `planSha256` текста плана без `grillSha256`. `projects/agent-kit/assets/checks/flow-plan.mjs:holdsOf` — `(branch)` без sha. `projects/agent-kit/assets/checks/plan-commands.mjs:planAsk` — превью `plan-window`, `plan-read`, `plan-run` и `plan-claims` своего плана берут `planTextAt`, держит ли отметка — `holds(branch)`. `projects/agent-kit/assets/checks/plan-drift.mjs:taskFault` — «план изменён после одобрения» судит `holds(branch)` |
| Dependencies | `records.mjs` берёт `planTextAt` из `plan-text.mjs`; `plan-text.mjs` берёт только `git.mjs`; `git.mjs` не берёт ничего; цикла нет. Команды окна берут `planTextAt` тем же динамическим импортом, что `planOf`. Измерители и `flow-step.mjs` зовут `git.lastChangedBy` у своего `git` и `plan-text.mjs` не берут |
| Coupling | `projects/agent-kit/assets/task-flow/source/git.mjs` outgoing 0 → 0; `projects/agent-kit/assets/task-flow/source/plan-text.mjs` outgoing 1 → 1; `projects/agent-kit/assets/task-flow/source/records.mjs` outgoing 3 → 3; `projects/agent-kit/assets/checks/flow-plan.mjs` outgoing 9 → 9; `projects/agent-kit/assets/checks/plan-commands.mjs` outgoing 4 → 4; `projects/agent-kit/assets/checks/plan-drift.mjs` outgoing 0 → 0; `projects/agent-kit/assets/checks/flow-guard-run.mjs` outgoing 1 → 1; `projects/agent-kit/assets/checks/flow-step.mjs` outgoing 1 → 1; `projects/agent-kit/assets/task-flow/measure/plan.mjs` outgoing 1 → 1; `projects/agent-kit/assets/task-flow/measure/progress.mjs` outgoing 1 → 1; `projects/agent-kit/assets/task-flow/measure/footprint.mjs` outgoing 1 → 1; `projects/agent-kit/assets/task-flow/measure/design.mjs` outgoing 1 → 1; циклов нет |
| Patterns | Information Expert — `projects/agent-kit/assets/task-flow/source/git.mjs:lastChangedBy`; какой коммит несёт текст плана, знает история ветки, и правило «последний, кроме разбора папки» живёт в одном методе, который зовут все читатели; dropped: свой поиск коммита в каждом читателе (сейчас `addedBy`, `git log --diff-filter=A` и особый случай `legacyBranches`) и перенос начала работы на последний коммит — он ломает отсчёт тронутых файлов и красный запуск проверок |
| Terms | «текст плана», «ход работы» — в черновике `plan-approval-once`; «начало работы» вводится там же в этапе 3; в словарь новых слов не идёт |
| Input | строка замены, пункт «превышение» и «отказ от» в решениях, строка «Файл добавлен», пункт превышения в тексте коммита (SC-AK-2322); правка grill.md, разбор на диске и нет в истории и наоборот (SC-AK-2323); закоммиченная правка plan.md, правка на диске без коммита, разбор папки (SC-AK-2324); старая отметка с отпечатком действующего плана, старая отметка из списка после строки замены (SC-AK-2325); удалённая запись сессии и убранная запись ответа (SC-AK-2326); `plan-read`, превью `plan-window` и доказательство ролей при строке пересмотра в progress (SC-AK-2327); `plan-drift-call` после строки пересмотра и после правки plan.md (SC-AK-2328); перебазирование ветки с тем же текстом плана, `plan-red` при правке на диске, `plan-red` после закоммиченной правки при сделанном шаге — красный на дереве начала работы, старая отметка после перебазирования (SC-AK-2329); после закоммиченной правки шага `step N.M` и готовность проходят, progress сверяется с новыми шагами, след считается тронутым с начала работы, разбор папки проходит, правка grill.md шаг не отказывает, `git.lastChangedBy` и `planOfBranch` дают один коммит текста (SC-AK-2330); незакоммиченная правка plan.md отказывает шаг — вместо второго случая SC-AK-1539 «новая ветка с правленым планом отказана» и случая SC-AK-1407 «разбор правлен после плана — отказ», которые переписываются под новый номер (SC-AK-2331). Отказ: отметка без места ответа, без пути плана. Наборы `projects/agent-kit/tests/approval-holds.test.sh`, `projects/agent-kit/tests/plan-proof.test.sh`, `projects/agent-kit/tests/plan-drift.test.sh`, `projects/agent-kit/tests/task-flow-script-steps.test.sh` |
| Bounds | форма окна, ответа роли и строки `PLAN-REVIEW` не меняется. `goal-critic` по-прежнему доказывает чтение разбора у окна и в `plan-red`, но отметку разбор не держит. Шаги, след и бюджет читают действующий план от нового текста; `plan-diff-read` идёт за ним. Начало работы не двигается: отметки шагов (`flow-stage.mjs`) держатся на отпечатке текста шага, отсчёт тронутых файлов (`flow-ready.mjs:untouchedPaths`) — от `addedBy`. Отметку по-прежнему нельзя записать инструментом (`flow-guard.mjs`, пути `rt-kit/approval/`). Старая отметка без отпечатка, которой нет в списке, по-прежнему не держится: такие отметки — ветки до 0.42, список пишет хук при первом вызове. Отметку держит текст, а не история правок: план, вернувшийся к одобренному тексту, снова одобрен. Правка только пробелами в конце строки правкой не считается, как и сейчас в `planHash` |
| Priority | надёжность одобрения важнее повторной сверки записи при каждом чтении: запись и ответ сверяются один раз, при записи отметки, когда они точно есть |
| Budget | `projects/agent-kit/assets/task-flow/source/git.mjs` up to 270 lines; `projects/agent-kit/assets/task-flow/source/plan-text.mjs` up to 125 lines; `projects/agent-kit/assets/task-flow/source/records.mjs` up to 150 lines; `projects/agent-kit/assets/checks/flow-plan.mjs` up to 470 lines; `projects/agent-kit/assets/checks/plan-commands.mjs` plus 6; `projects/agent-kit/assets/checks/plan-drift.mjs` plus 2; `projects/agent-kit/assets/checks/flow-guard-run.mjs` up to 126 lines; `projects/agent-kit/assets/checks/flow-step.mjs` up to 500 lines; `projects/agent-kit/assets/task-flow/measure/plan.mjs` up to 30 lines; `projects/agent-kit/assets/task-flow/measure/progress.mjs` up to 52 lines; `projects/agent-kit/assets/task-flow/measure/footprint.mjs` up to 37 lines; `projects/agent-kit/assets/task-flow/measure/design.mjs` up to 262 lines; `projects/agent-kit/tests/approval-holds.test.sh` up to 260 lines; `projects/agent-kit/tests/plan-proof.test.sh` up to 400 lines; `projects/agent-kit/tests/plan-drift.test.sh` up to 380 lines; `projects/agent-kit/tests/task-flow-script-steps.test.sh` up to 500 lines; `projects/agent-kit/tests/flow-doubles.mjs` up to 200 lines; new code files: 0; new test files: 1; new dependencies: 0 |

## Task footprint

| What | Where |
| --- | --- |
| Specs (правится) | `docs/specs/agent-kit/proposed/plan-approval-once/` |
| Specs | `docs/specs/agent-kit/turn-guards/plan-read/` |
| Specs (правится) | `docs/specs/agent-kit/turn-guards/flow-script/` |
| Code (правится) | `projects/agent-kit/assets/task-flow/source/git.mjs` |
| Code (правится) | `projects/agent-kit/assets/task-flow/source/plan-text.mjs` |
| Code (правится) | `projects/agent-kit/assets/task-flow/source/records.mjs` |
| Code (правится) | `projects/agent-kit/assets/checks/flow-plan.mjs` |
| Code (правится) | `projects/agent-kit/assets/checks/plan-commands.mjs` |
| Code (правится) | `projects/agent-kit/assets/checks/plan-drift.mjs` |
| Code (правится) | `projects/agent-kit/assets/checks/flow-guard-run.mjs` |
| Code (правится) | `projects/agent-kit/assets/checks/flow-step.mjs` |
| Code (правится) | `projects/agent-kit/assets/task-flow/measure/plan.mjs` |
| Code (правится) | `projects/agent-kit/assets/task-flow/measure/progress.mjs` |
| Code (правится) | `projects/agent-kit/assets/task-flow/measure/footprint.mjs` |
| Code (правится) | `projects/agent-kit/assets/task-flow/measure/design.mjs` |
| Code | `projects/agent-kit/assets/checks/plan-proof.mjs`, `projects/agent-kit/assets/checks/flow-guard.mjs`, `projects/agent-kit/assets/checks/flow-ready.mjs`, `projects/agent-kit/assets/checks/flow-stage.mjs` |
| Tests (правится) | `projects/agent-kit/tests/approval-holds.test.sh` |
| Tests (правится) | `projects/agent-kit/tests/plan-proof.test.sh` |
| Tests (правится) | `projects/agent-kit/tests/plan-drift.test.sh` |
| Tests (правится) | `projects/agent-kit/tests/task-flow-script-steps.test.sh` |
| Tests (правится) | `projects/agent-kit/tests/flow-doubles.mjs` |
| Tests | `projects/agent-kit/tests/plan-claims.test.sh`, `projects/agent-kit/tests/flow-plan-forms.test.sh`, `projects/agent-kit/tests/task-flow-script.test.sh`, `projects/agent-kit/tests/flow-approval.test.sh`, `projects/agent-kit/tests/flow-stage.test.sh`, `projects/agent-kit/tests/checks-board-folders.test.sh` |
| Laid copies (правится) | `tools/task-flow/source/git.mjs`, `tools/task-flow/source/plan-text.mjs`, `tools/task-flow/source/records.mjs`, `tools/flow-plan.mjs`, `tools/plan-commands.mjs`, `tools/plan-drift.mjs`, `tools/flow-guard-run.mjs`, `tools/flow-step.mjs`, `tools/task-flow/measure/plan.mjs`, `tools/task-flow/measure/progress.mjs`, `tools/task-flow/measure/footprint.mjs`, `tools/task-flow/measure/design.mjs` |
| Rules | `.claude/skills/task-flow-plan/` |

## What counts as done

- После одобрения строка замены, пункт «превышение» или «отказ от», строка «Файл добавлен», такой же пункт в
  тексте коммита, правка или пропажа grill.md, перебазирование ветки не снимают отметку.
- Правка plan.md на диске или в коммите снимает отметку. `plan-red` при незакоммиченной правке отказывает с
  ходом; после закоммиченной правки запускает проверки на дереве начала работы и пишет отметку на новый текст.
- После закоммиченной правки плана шаги, ход работы, след, решение и готовность читают новый текст; отсчёт
  работы и тронутых файлов идёт от начала работы; разбор папки проходит.
- Отметка, выданная до выпуска, держится, пока plan.md не менялся после её коммита плана.
- Пропавшая запись сессии не снимает отметку; `plan-red` без записи и ответа окна отметку не пишет.
- `plan-read`, превью `plan-window`, `PLAN-REVIEW <H>` ролей и `planSha256` отметки несут один отпечаток
  текста плана. `plan-drift-call` пишет «план изменён после одобрения» только после правки plan.md.

## Stages

### 1. Отметку держит текст плана

- **Steps:**
    1. `git.lastChangedBy` и `planTextAt` читают текст плана, `fingerprintFault` судит отметку по нему без разбора и без sha, новый набор проверяет ход работы, разбор, правку плана, старые отметки и перебазирование
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/approval-holds.test.sh 2>&1 | grep -cE 'ok +SC-AK-232[2-5]'` → >= 12
    2. Сверка записи сессии и ответа уходит в момент записи `plan-red`, `approvalFault` судит только форму отметки и текст плана
       Check: `set -o pipefail; { VERBOSE=1 bash projects/agent-kit/tests/approval-holds.test.sh; VERBOSE=1 bash projects/agent-kit/tests/task-flow-script-steps.test.sh; } 2>&1 | grep -cE 'ok +.*SC-AK-2326'` → >= 3
    3. `plan-red` запускает проверки нового текста на дереве начала работы и отказывает при незакоммиченной правке, читатели плана берут новый текст и старое начало работы
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/approval-holds.test.sh 2>&1 | grep -cE 'ok +SC-AK-23(29|30)'` → >= 6
    4. `changedSincePlan` сравнивает plan.md с текстом последней правки и не держит grill.md, второй случай SC-AK-1539 и случай SC-AK-1407 заменены случаями SC-AK-2331, сценарии SC-AK-1407 и SC-AK-1539 и привязка SC-AK-1539 в спеке `flow-script` говорят о тексте последней правки
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/task-flow-script-steps.test.sh 2>&1 | grep -cE 'ok +.*SC-AK-2331'` → >= 2
- **Readiness sign:** в наборе `approval-holds` зелены не меньше 12 случаев SC-AK-2322…2325 и 6 случаев
  SC-AK-2329…2330; случаи SC-AK-2326 зелёные в двух наборах; два случая SC-AK-2331 зелёные в
  `task-flow-script-steps`.
- **Verified by:** `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/approval-holds.test.sh 2>&1 | grep -cE 'ok +SC-AK-23(2[2-6]|29|30)'` — число не меньше 20.

### 2. Окно, чтение ролей и проверка ветки по тексту плана

- **Steps:**
    1. `plan-read`, `plan-window`, `plan-ask-call` и `plan-red` берут отпечаток текста плана, роли доказывают чтение текста плана при строке пересмотра в progress
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/plan-proof.test.sh 2>&1 | grep -cE 'ok +SC-AK-2327'` → >= 4
    2. `plan-drift-call` пишет «план изменён после одобрения» только после правки plan.md
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/plan-drift.test.sh 2>&1 | grep -cE 'ok +.*SC-AK-2328'` → >= 2
    3. Разложенные копии совпадают с ресурсами пакета, все наборы окна, отметки и читателей плана зелёные
       Check: `set -o pipefail; bash projects/agent-kit/tests/approval-holds.test.sh >/dev/null 2>&1 && pnpm run agent-kit:check >/dev/null 2>&1 && for s in approval-holds plan-proof plan-drift plan-claims task-flow-script-steps flow-plan-forms task-flow-script flow-approval flow-stage checks-board-folders; do bash projects/agent-kit/tests/$s.test.sh 2>&1 | tail -1; done | grep -c ', 0 провалов$'` → = 10
- **Readiness sign:** десять наборов кончаются строкой «0 провалов», `agent-kit:check` проходит.
- **Verified by:** `set -o pipefail; for s in approval-holds plan-proof plan-drift plan-claims task-flow-script-steps flow-plan-forms task-flow-script flow-approval flow-stage checks-board-folders; do bash projects/agent-kit/tests/$s.test.sh 2>&1 | tail -1; done | grep -c ', 0 провалов$'` — число 10.

### 3. Договорённость

- **Steps:**
    1. Черновик `plan-approval-once` получает сценарии SC-AK-2322…2331 со ссылками на наборы и термин «начало работы», `node tools/check-specs.mjs` зелёный
       Check: `bash -c 'node tools/check-specs.mjs >/dev/null && cat docs/specs/agent-kit/proposed/plan-approval-once/*.md | grep -cE "^### SC-AK-23(2[2-9]|3[01]) "'` → = 10
- **Readiness sign:** в черновике стоят десять сценариев, проверка спек проходит.
- **Verified by:** `bash -c 'node tools/check-specs.mjs >/dev/null && cat docs/specs/agent-kit/proposed/plan-approval-once/*.md | grep -cE "^### SC-AK-23(2[2-9]|3[01]) "'` — число 10.

## What this work does not do

- Порядок «роли → `plan-red` → окно» и лёгкий путь без окна — RT-3960.
- Одна функция чтения шагов с заменами и проверки, которые не запирают друг друга — RT-3961.
- Тексты правил, слияние черновика в `turn-guards/plan-read` и выпуск — RT-3962. Статьи «The mark»,
  первая статья «The window and the exit», термины «The effective plan» и «The exact-form window» в
  `docs/specs/agent-kit/turn-guards/plan-read/spec.md`, сценарии SC-AK-2136…2138 и строки привязки в
  `implementation.md` меняются при слиянии; старые случаи этих сценариев в `plan-proof.test.sh` в этой
  задаче переписываются под новые номера.
- Режим папки задачи на диске (`flow.taskFolder: "workcopy"`): он есть только на ветке эпика RT-3869. Его
  `planOf` правит RT-3942; при слиянии main в RT-3869 его чтение плана переходит на `planTextAt` — это
  строка плана эпика RT-3958 о RT-3942.
