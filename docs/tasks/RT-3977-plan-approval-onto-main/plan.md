# План

**Task:** RT-3977 · **Branch:** RT-3977-plan-approval-onto-main
**Spec:** `docs/specs/agent-kit/turn-guards/plan-read/spec.md`
**Behaviour:** changes
**Причина:** работа эпика RT-3958 сделана на коде, который `main` за это время переписал, и в `main` не попала — слово владельца «Пересобрать эпик от main» и сверка эпика с `main` 06.12.

Договорённость уже стоит текстом спеки на ветке эпика `origin/RT-3958-plan-approval-once`. Это `plan-read/spec.md`,
`plan-read/plan-claims/spec.md` и статьи `flow-script/step-mark`. Работа переносит этот текст на `main` вместе с кодом.

RT-3977 — первая задача пересобранного эпика RT-3958. Она заменяет RT-3959 и RT-3964 и стоит на `main`.

## Points

- **A:** на `main` отметку одобрения держат отпечаток действующего плана с ходом работы и отпечаток разбора. Каждая
  строка пересмотра снимает отметку, `flow-plan.mjs:revisedMark` возвращает её после чтения ролями. Наборы строки
  Input идут после шагов, и набор, который зовёт проверка шага, запускается второй раз. Предел запуска — постоянная
  `PLAN_RUN_LIMIT_MS`. Работа RT-3959 и RT-3964 стоит только на старой ветке эпика. Слияние `main` в неё даёт 23
  файла с конфликтами и 56 красных случаев.
- **This task reaches:** `plan-claims` ловит ещё три механические ошибки. Наборы Input запускаются одновременно и один
  раз, предел берётся из настройки главной ветки. Одобрение снимает только правка plan.md. Ход работы, разбор,
  перебазирование и новая сессия отметку не трогают. Все читатели плана берут plan.md последней правки. В этом дереве
  это видно сразу после слияния PR: копии в `tools/` меняются в том же PR. Другие деревья увидят это после выпуска
  пакета в RT-3962.
- **Sign:** `bash projects/agent-kit/tests/approval-holds.test.sh 2>&1 | tail -1` кончается строкой «0 провалов», набор
  `plan-claims.test.sh` держит случаи SC-AK-2333…SC-AK-2337. Видят исполнитель и владелец в выводе наборов.
- **Milestone G of the epic:** за 7 дней после выпуска — не больше одного окна одобрения на задачу и ни одной серии
  больше трёх отказов `plan-drift-stop` подряд (`docs/plans/plan-approval-once.md`, эпик RT-3958). Задача снимает
  главную причину повторных окон и механические круги ролей. Измерение — работа RT-3962.
- **Metric:** нет: работа эпика RT-3958 не попала в `main`, и движок `main` снимает одобрение при каждой строке хода
  работы.

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | `projects/agent-kit/assets/checks/plan-claims.mjs:ROWS` получает три строки RT-3964 после строки занятого номера: вызывающий вне следа, номер без текста, `grep -c` по нескольким файлам. `projects/agent-kit/assets/checks/plan-claims.mjs:claimsOf` даёт порты `callers` и `scenarios`. `projects/agent-kit/assets/checks/plan-commands.mjs:runLimitMs` — `planRunLimitSeconds` из `.claude/rt-kit/checks.json` главной ветки, 150 с без настройки или при ошибочном значении. `projects/agent-kit/assets/checks/plan-run.mjs:checkRunner` — асинхронный вход: `suites(paths)` запускает наборы Input одновременно как `VERBOSE=1 bash <набор> 2>&1` и хранит вывод. `step(command)` подменяет такой вызов повтором сохранённого вывода. `projects/agent-kit/assets/checks/plan-run.mjs:runPlanText` — сначала наборы, потом шаги, один предел; строки `SUITE … timeout` и `PLAN-RUN-END` прежние. `projects/agent-kit/assets/checks/plan-run.mjs:suitesOf` — наборы строки Input. `projects/agent-kit/assets/task-flow/source/git.mjs:lastChangedBy` — sha последнего коммита ветки, который добавил или изменил файл; коммит, который удаляет файл, не считается. `projects/agent-kit/assets/task-flow/source/git.mjs:open` отдаёт ещё `root()`. `projects/agent-kit/assets/task-flow/source/plan-text.mjs:planTextAt` — `{ base, sha, text, hash, edited }`: начало работы, коммит текста плана, текст, отпечаток и правка на диске. `edited` верно и тогда, когда plan.md удалён, а папка стоит: удаление plan.md тоже его правка. `projects/agent-kit/assets/task-flow/source/plan-text.mjs:heldText` — то же по истории копии и `sameAt(sha)`. `projects/agent-kit/assets/task-flow/source/plan-text.mjs:freshOf` — ход работы без строк замены, написанных до правки этой проверки в plan.md. `projects/agent-kit/assets/task-flow/source/plan-text.mjs:planOf` строит действующий план от текста плана. `projects/agent-kit/assets/task-flow/source/plan-text.mjs:currentOf` удаляется. `projects/agent-kit/assets/task-flow/source/records.mjs:approvalFault` — `(mark, task)`: ответ метки, место ответа и отпечаток текста плана; запись сессии сверяется один раз, при записи метки. `projects/agent-kit/assets/task-flow/source/records.mjs:fingerprintFault` сохраняет путь старых отметок и читает его через `heldText` вместо `currentOf`. Отметка прежнего издания держится, пока текст plan.md равен тексту её коммита плана. Отметка без отпечатка держится по списку старых отметок. `projects/agent-kit/assets/checks/flow-step.mjs:planOfBranch` — начало работы, текст последней правки и `fresh`; `words.legacyBranches` остаётся везде, где стоит сейчас. `projects/agent-kit/assets/checks/flow-step.mjs:changedSincePlan` — plan.md сверяется с текстом плана, grill.md растёт. `projects/agent-kit/assets/checks/flow-stage.mjs:runStage`, `projects/agent-kit/assets/checks/flow-guard-run.mjs:guardContext`, `projects/agent-kit/assets/task-flow/measure/plan.mjs:approved`, `projects/agent-kit/assets/task-flow/measure/progress.mjs:mirrors`, `projects/agent-kit/assets/task-flow/measure/footprint.mjs:touched` и `projects/agent-kit/assets/task-flow/measure/design.mjs:listOf` читают текст `lastChangedBy`. Отсчёт работы они ведут от `addedBy`. `projects/agent-kit/assets/checks/flow-ready.mjs` — только комментарий заголовка. `projects/agent-kit/assets/checks/plan-commands.mjs:ownPlan` — текст плана своей папки. `projects/agent-kit/assets/checks/plan-commands.mjs:planAsk` судит окно по нему; рабочий plan.md, отличный от своего коммита, отказывает окну. `projects/agent-kit/assets/checks/flow-plan.mjs:runPlanRed` становится асинхронной и отказывает при правке plan.md на диске. Проверки она запускает через `checkRunner` с пределом `runLimitMs`. Запуск дольше предела не даёт метку и называет самый долгий набор или шаг. После закоммиченной правки plan.md посреди работы `runPlanRed` запускает проверки нового текста на дереве начала работы `base`, коммита, который добавил plan.md. Коммит правки для этого не берётся: на нём проверки сделанных шагов уже зелёные. Красные итоги прежней метки берутся снова только при равенстве её `planSha256` отпечатку текста плана. Новый текст запускается целиком. Метка пишет `planSha256` текста плана, без `grillSha256` и `revisions`. `projects/agent-kit/assets/checks/flow-plan.mjs:revisedMark` удаляется. `projects/agent-kit/assets/checks/flow-plan.mjs:holdsOf` — `(branch)` без sha. `projects/agent-kit/assets/checks/task-flow-script.mjs` ждёт обещание `runPlanRed` в команде `plan-red`. `projects/agent-kit/assets/checks/plan-drift.mjs:taskFault` судит «план изменён после одобрения» по `holds(branch)`. `projects/agent-kit/assets/checks/plan-revised.mjs:ownerRevisions` сохраняет правило. Вызывающий — `projects/agent-kit/assets/checks/flow-guard.mjs:judgeProgress` вместо `revisedMark`, он передаёт `flow-decision.mjs:scenariosOf`, чтобы диапазоны номеров строки Sign читались целиком. Страж задаёт вопрос `ask` на новую строку замены, «превышение», «отказ от» или «слово владельца», которую называет `ownerRevisions`. `projects/agent-kit/assets/checks/plan-revised.mjs:revisionLines` удаляется |
| Dependencies | `plan-text.mjs` берёт `git.mjs` и `steps.mjs` для `freshOf`; `git.mjs` не берёт ничего. `records.mjs` берёт `heldText` из `plan-text.mjs`. `flow-plan.mjs` берёт `checkRunner` и `suitesOf` из `plan-run.mjs`, `runLimitMs` из `plan-commands.mjs` и больше не берёт `plan-revised.mjs`. `flow-guard.mjs` берёт `ownerRevisions` из `plan-revised.mjs`, который уже импортирует, и `scenariosOf` из `flow-decision.mjs`. `flow-decision.mjs` берёт только `coupling-plan.mjs`, тот не берёт ничего: цикла нет. `plan-run.mjs` не импортирует ни `flow-plan.mjs`, ни `plan-commands.mjs`. Измерители зовут `git.lastChangedBy` у своего `git` и `plan-text.mjs` не берут |
| Coupling | `projects/agent-kit/assets/checks/plan-claims.mjs` исходящие 3 → 3; `projects/agent-kit/assets/checks/plan-run.mjs` исходящие 2 → 2; `projects/agent-kit/assets/checks/plan-commands.mjs` исходящие 6 → 6; `projects/agent-kit/assets/checks/flow-plan.mjs` исходящие 10 → 10 — минус связь с plan-revised, плюс связь с plan-run; `projects/agent-kit/assets/checks/plan-drift.mjs` исходящие 0 → 0; `projects/agent-kit/assets/checks/plan-revised.mjs` исходящие 1 → 1; `projects/agent-kit/assets/checks/flow-step.mjs` исходящие 1 → 1; `projects/agent-kit/assets/checks/flow-guard-run.mjs` исходящие 1 → 1; `projects/agent-kit/assets/checks/flow-guard.mjs` исходящие 3 → 4 — связь с flow-decision ради чтения диапазонов строки Sign; `projects/agent-kit/assets/checks/flow-stage.mjs` исходящие 2 → 2; `projects/agent-kit/assets/checks/flow-ready.mjs` исходящие 4 → 4; `projects/agent-kit/assets/checks/task-flow-script.mjs` исходящие 15 → 15; `projects/agent-kit/assets/task-flow/source/git.mjs` исходящие 0 → 0; `projects/agent-kit/assets/task-flow/source/plan-text.mjs` исходящие 1 → 2 — связь с steps для сброса строк замены старой проверки; `projects/agent-kit/assets/task-flow/source/records.mjs` исходящие 3 → 3; `projects/agent-kit/assets/task-flow/measure/plan.mjs` исходящие 1 → 1; `projects/agent-kit/assets/task-flow/measure/progress.mjs` исходящие 1 → 1; `projects/agent-kit/assets/task-flow/measure/footprint.mjs` исходящие 1 → 1; `projects/agent-kit/assets/task-flow/measure/design.mjs` исходящие 1 → 1; циклов нет |
| Patterns | Strategy — `projects/agent-kit/assets/checks/plan-claims.mjs:ROWS`; новое заявление — новая строка таблицы, старые строки не правятся; отброшено: отдельная команда на каждую находку. Facade — `projects/agent-kit/assets/checks/plan-run.mjs:checkRunner`; `plan-run` и `plan-red` запускают проверки плана одним входом, каждый набор один раз; отброшено: синхронный запуск наборов по одному из RT-3964 и кеш наборов в каждой команде. Information Expert — `projects/agent-kit/assets/task-flow/source/git.mjs:lastChangedBy`; какой коммит несёт текст плана, знает история ветки, и правило живёт в одном методе; отброшено: свой поиск коммита в каждом читателе |
| Terms | «текст плана» — plan.md последнего коммита ветки, который добавил или изменил его; «начало работы» — коммит, который добавил plan.md; «предел запуска» — время всего запуска проверок плана. Слова определены в `plan-read/spec.md` ветки эпика и переходят в спеку `main` на этапе 3 |
| Input | три строки `plan-claims` (SC-AK-2333…SC-AK-2335); предел и один запуск набора (SC-AK-2336); `plan-red` дольше предела (SC-AK-2337); строка замены, «превышение», «отказ от», «Файл добавлен», пункт в тексте коммита (SC-AK-2322); правка grill.md, разбор на диске без истории и наоборот (SC-AK-2323); закоммиченная правка plan.md, правка на диске без коммита, закоммиченное удаление plan.md при стоящей папке (SC-AK-2324); отметка `main` с `grillSha256` и `revisions`, отметка без отпечатка из списка (SC-AK-2325); удалённая запись сессии (SC-AK-2326); `plan-read` и превью `plan-window` (SC-AK-2327); `plan-drift` после пересмотра и после правки plan.md (SC-AK-2328); перебазирование и `plan-red` при правке на диске (SC-AK-2329); читатели после закоммиченной правки (SC-AK-2330); незакоммиченная правка отказывает шаг (SC-AK-2331); строка замены старой проверки после правки plan.md (SC-AK-2332); строка пересмотра, которую называет `ownerRevisions`, с диапазоном номеров строки Sign — вопрос стража (SC-AK-2338). `plan-red` после закоммиченной правки plan.md при сделанных шагах: красный запуск на дереве начала работы и итоги прежней метки по отпечатку (SC-AK-2339). Номера: новые: SC-AK-2322…SC-AK-2339; SC-AK-2188 переезжает заголовком в `plan-read/plan-claims` как ссылка; SC-AK-2190 и SC-AK-2191 снимаются, их заменяют SC-AK-2322 и SC-AK-2338. Меняются SC-AK-1721: отметка другого коммита плана держится, пока текст plan.md тот же; и SC-AK-2192: «только» снимается. Ссылка SC-AK-2136: разбор папки отметку не снимает. Отказ: правка plan.md без коммита, отметка без места ответа или пути плана. Наборы `projects/agent-kit/tests/plan-claims.test.sh`, `projects/agent-kit/tests/approval-holds.test.sh`, `projects/agent-kit/tests/plan-revised.test.sh`, `projects/agent-kit/tests/plan-drift.test.sh` |
| Bounds | форма окна, строки `PLAN-REVIEW`, `SUITE`, `STEP` и `PLAN-RUN-END <H> 1/1 [timeout]` не меняется. `STEP_LIMIT_MS` остаётся пределом одного шага. Отметку по-прежнему нельзя записать инструментом. Замена проверки шага строки Sign по-прежнему идёт к владельцу. `plan-commands.mjs:listLegacy` и поддомены `plan-read/cause` и `plan-read/handed` не меняются. Отметки старой формы в `tests/flow-step-guard-lib.sh:approve`, `tests/turn-replay-tree.sh:approve_plan` и `tests/flow-doubles.mjs:placed` держатся по пути старых отметок и не правятся. Предел читается только с главной ветки. Случай `push-ready` о закоммиченной правке plan.md держит только `pnpm run agent-kit:hooks` перед отправкой: набор идёт 60 с и в проверки шагов не входит |
| Priority | механика ролей идёт первой — слово владельца «Задачей эпика первой». Надёжность одобрения важнее повторной сверки записи сессии: запись сверяется при записи метки. Один запуск набора важнее порядка RT-3964: наборы идут одновременно, как в RT-3947. Предел 150 с ниже 180 с, после которых среда уводит вызов роли в фон |
| Budget | `projects/agent-kit/assets/checks/plan-claims.mjs` до 320; `projects/agent-kit/assets/checks/plan-run.mjs` до 190; `projects/agent-kit/assets/checks/plan-commands.mjs` до 285; `projects/agent-kit/assets/checks/flow-plan.mjs` до 500; `projects/agent-kit/assets/checks/plan-drift.mjs` до 320; `projects/agent-kit/assets/checks/plan-revised.mjs` до 80; `projects/agent-kit/assets/checks/flow-step.mjs` до 500; `projects/agent-kit/assets/checks/flow-guard-run.mjs` до 135; `projects/agent-kit/assets/checks/flow-guard.mjs` до 500; `projects/agent-kit/assets/checks/flow-stage.mjs` до 110; `projects/agent-kit/assets/checks/flow-ready.mjs` до 120; `projects/agent-kit/assets/checks/task-flow-script.mjs` до 450; `projects/agent-kit/assets/task-flow/source/git.mjs` до 285; `projects/agent-kit/assets/task-flow/source/plan-text.mjs` до 170; `projects/agent-kit/assets/task-flow/source/records.mjs` до 165; `projects/agent-kit/assets/task-flow/measure/plan.mjs` до 35; `projects/agent-kit/assets/task-flow/measure/progress.mjs` до 60; `projects/agent-kit/assets/task-flow/measure/footprint.mjs` до 45; `projects/agent-kit/assets/task-flow/measure/design.mjs` до 280; `projects/agent-kit/tests/plan-claims.test.sh` до 490; `projects/agent-kit/tests/approval-holds.test.sh` до 330; `projects/agent-kit/tests/plan-revised.test.sh` до 210; `projects/agent-kit/tests/plan-drift.test.sh` до 410; `projects/agent-kit/tests/plan-proof.test.sh` до 500; `projects/agent-kit/tests/task-flow-script-steps.test.sh` до 500; `projects/agent-kit/tests/push-ready.test.sh` до 500; `projects/agent-kit/tests/task-flow-script.test.sh` до 500; `projects/agent-kit/tests/task-flow-script-archive.test.sh` до 380; `projects/agent-kit/tests/flow-step-guard.test.sh` до 480; `projects/agent-kit/tests/flow-decision.test.sh` до 210; `projects/agent-kit/tests/flow-design.test.sh` до 440; `projects/agent-kit/tests/flow-doubles.mjs` до 210; новых файлов кода: 0 — новый набор `approval-holds.test.sh` не считается; новых зависимостей: 0 |

## Task footprint

| What | Where |
| --- | --- |
| Specs (правится) | `docs/specs/agent-kit/turn-guards/plan-read/` |
| Specs (правится) | `docs/specs/agent-kit/turn-guards/flow-script/` |
| Specs (правится) | `docs/specs/agent-kit/push-ready/` |
| Specs (правится) | `docs/specs/agent-kit/proposed/plan-window-last/spec.md`, `docs/specs/agent-kit/proposed/plan-steps-one-reading/spec.md` |
| Specs | `docs/specs/agent-kit/turn-guards/plan-read/cause/`, `docs/specs/agent-kit/turn-guards/plan-read/handed/` |
| Plans (правится) | `docs/plans/plan-approval-once.md`, `docs/plans/plan-approval-once-findings.md` |
| Archive (правится) | `docs/archive/RT-3959-approval-holds-plan-text.md`, `docs/archive/RT-3964-plan-claims-mechanics.md` |
| Rules (правится) | `projects/agent-kit/assets/rules/task-flow-plan.md`, `projects/agent-kit/assets/docs/GLOSSARY.md` |
| Laid rules (правится) | `.claude/skills/task-flow-plan/SKILL.md`, `docs/GLOSSARY.md` |
| Rules | `.claude/skills/code-design-choose/` |
| Code (правится) | `projects/agent-kit/assets/checks/plan-claims.mjs` |
| Code (правится) | `projects/agent-kit/assets/checks/plan-run.mjs` |
| Code (правится) | `projects/agent-kit/assets/checks/plan-commands.mjs` |
| Code (правится) | `projects/agent-kit/assets/checks/flow-plan.mjs` |
| Code (правится) | `projects/agent-kit/assets/checks/plan-drift.mjs` |
| Code (правится) | `projects/agent-kit/assets/checks/plan-revised.mjs` |
| Code (правится) | `projects/agent-kit/assets/checks/flow-step.mjs` |
| Code (правится) | `projects/agent-kit/assets/checks/flow-guard-run.mjs` |
| Code (правится) | `projects/agent-kit/assets/checks/flow-guard.mjs` |
| Code (правится) | `projects/agent-kit/assets/checks/flow-stage.mjs` |
| Code (правится) | `projects/agent-kit/assets/checks/flow-ready.mjs` |
| Code (правится) | `projects/agent-kit/assets/checks/task-flow-script.mjs` |
| Code (правится) | `projects/agent-kit/assets/task-flow/source/git.mjs` |
| Code (правится) | `projects/agent-kit/assets/task-flow/source/plan-text.mjs` |
| Code (правится) | `projects/agent-kit/assets/task-flow/source/records.mjs` |
| Code (правится) | `projects/agent-kit/assets/task-flow/measure/plan.mjs` |
| Code (правится) | `projects/agent-kit/assets/task-flow/measure/progress.mjs` |
| Code (правится) | `projects/agent-kit/assets/task-flow/measure/footprint.mjs` |
| Code (правится) | `projects/agent-kit/assets/task-flow/measure/design.mjs` |
| Code | `projects/agent-kit/assets/checks/plan-proof.mjs`, `projects/agent-kit/assets/checks/flow-data.mjs`, `projects/agent-kit/assets/checks/flow-decision.mjs`, `projects/agent-kit/assets/task-flow/source/steps.mjs` |
| Tests (правится) | `projects/agent-kit/tests/plan-claims.test.sh` |
| Tests (правится) | `projects/agent-kit/tests/approval-holds.test.sh` |
| Tests (правится) | `projects/agent-kit/tests/plan-revised.test.sh` |
| Tests (правится) | `projects/agent-kit/tests/plan-drift.test.sh` |
| Tests (правится) | `projects/agent-kit/tests/plan-proof.test.sh` |
| Tests (правится) | `projects/agent-kit/tests/task-flow-script-steps.test.sh` |
| Tests (правится) | `projects/agent-kit/tests/push-ready.test.sh` |
| Tests (правится) | `projects/agent-kit/tests/task-flow-script.test.sh` |
| Tests (правится) | `projects/agent-kit/tests/task-flow-script-archive.test.sh` |
| Tests (правится) | `projects/agent-kit/tests/flow-step-guard.test.sh` |
| Tests (правится) | `projects/agent-kit/tests/flow-decision.test.sh` |
| Tests (правится) | `projects/agent-kit/tests/flow-design.test.sh` |
| Tests (правится) | `projects/agent-kit/tests/flow-doubles.mjs` |
| Tests (правится) | `projects/agent-kit/tests/fixtures/plan-proof/plan.md` |
| Tests | `projects/agent-kit/tests/flow-step-guard-lib.sh`, `projects/agent-kit/tests/turn-replay-tree.sh`, `projects/agent-kit/tests/task-flow-script-merge.test.sh` |
| Laid copies (правится) | `tools/task-flow/source/git.mjs`, `tools/task-flow/source/plan-text.mjs`, `tools/task-flow/source/records.mjs`, `tools/task-flow/measure/plan.mjs`, `tools/task-flow/measure/progress.mjs`, `tools/task-flow/measure/footprint.mjs`, `tools/task-flow/measure/design.mjs` |
| Laid copies (правится) | `tools/plan-claims.mjs`, `tools/plan-run.mjs`, `tools/plan-commands.mjs`, `tools/flow-plan.mjs`, `tools/plan-drift.mjs`, `tools/plan-revised.mjs`, `tools/flow-step.mjs`, `tools/flow-guard-run.mjs`, `tools/flow-guard.mjs`, `tools/flow-stage.mjs`, `tools/flow-ready.mjs`, `tools/task-flow-script.mjs` |

Копии в `tools/`, `.claude/skills/` и `docs/GLOSSARY.md` пишет `pnpm run agent-kit:sync`, руками они не правятся.

## What counts as done

- `plan-claims` отказывает вызывающему вне следа, номеру без текста и `grep -c` по нескольким файлам. Строка занятого
  номера работает как прежде.
- `plan-run` и `plan-red` запускают наборы Input одновременно и один раз, проверки шагов читают их вывод. Предел —
  `planRunLimitSeconds` главной ветки, 150 с без настройки. `plan-red` не даёт метку запуску дольше предела.
- Строка хода работы, правка grill.md, перебазирование и новая сессия не снимают отметку. Правка plan.md на диске, в
  коммите или его закоммиченное удаление снимают её.
- После закоммиченной правки plan.md посреди работы `plan-red` запускает проверки на дереве начала работы и даёт метку
  новому тексту.
- Окно, `plan-read`, `plan-run`, `plan-claims`, шаг, этап и измерители читают plan.md последней правки. Рабочий plan.md,
  отличный от своего коммита, отказывает окну и шагу.
- `flow-plan.mjs:revisedMark` снят, новая метка не пишет `grillSha256` и `revisions`. Новую строку пересмотра, которую
  называет `ownerRevisions`, страж отдаёт владельцу вопросом.
- Поддомен `plan-read/plan-claims` держит заголовки SC-AK-2174…SC-AK-2179, SC-AK-2183, SC-AK-2188 и SC-AK-2333…SC-AK-2335.
- План эпика `docs/plans/plan-approval-once.md` стоит на `main`: RT-3977 вместо RT-3959 и RT-3964, база `main`.
- `pnpm run agent-kit:check` проходит, `pnpm run agent-kit:hooks` кончается без провалов.

## Stages

Случаи наборов добавляются шаг за шагом: случай следующего шага не пишется раньше этого шага. Под `set -o pipefail`
проверка шага совпадает, только когда весь набор кончается с кодом 0.

### 1. Строки plan-claims и предел запуска

- **Steps:**
    1. Три строки RT-3964 в `plan-claims.mjs:ROWS` рядом со строкой занятого номера
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/plan-claims.test.sh 2>&1 | grep -cE 'ok +SC-AK-233[345] '` → >= 27
    2. `runLimitMs` с главной ветки и `checkRunner`: наборы Input одновременно и один раз, проверки шагов читают их вывод
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/plan-claims.test.sh 2>&1 | grep -cE 'ok +SC-AK-2336 '` → >= 5
    3. `plan-red` идёт через `checkRunner` и отказывает красному запуску дольше предела
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/plan-claims.test.sh 2>&1 | grep -cE 'ok +SC-AK-2337 '` → >= 2
- **Readiness sign:** набор `plan-claims` держит не меньше 34 случаев SC-AK-2333…SC-AK-2337 и прежние случаи
  SC-AK-2188.
- **Verified by:** `bash projects/agent-kit/tests/plan-claims.test.sh 2>&1 | tail -1` — строка кончается «0 провалов».

### 2. Отметку одобрения держит текст plan.md

- **Steps:**
    1. Источник текста плана: `git.mjs:lastChangedBy`, `plan-text.mjs:planTextAt`, `records.mjs:approvalFault` по отпечатку текста, путь старых отметок без `currentOf`, набор `approval-holds`
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/approval-holds.test.sh 2>&1 | grep -cE 'ok +SC-AK-232[2-6] '` → >= 25
    2. Шаг, этап, контекст стража и измерители читают последнюю правку plan.md, строки замены старой проверки сбрасываются
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/approval-holds.test.sh 2>&1 | grep -cE 'ok +SC-AK-23(29|3[0-2]) '` → >= 20
    3. Окно, `plan-red` и `plan-drift` судят текст плана, `plan-red` после правки идёт на дереве начала работы, `revisedMark` снят, `ownerRevisions` зовёт страж
       Check: `set -o pipefail; { VERBOSE=1 bash projects/agent-kit/tests/approval-holds.test.sh 2>&1; VERBOSE=1 bash projects/agent-kit/tests/plan-revised.test.sh 2>&1; VERBOSE=1 bash projects/agent-kit/tests/plan-drift.test.sh 2>&1; } | grep -cE 'ok +SC-AK-(2327|2328|2338|2339) '` → >= 13
- **Readiness sign:** набор `approval-holds` держит не меньше 45 случаев SC-AK-2322…SC-AK-2332. Наборы держат
  SC-AK-2327, SC-AK-2328, SC-AK-2338 и SC-AK-2339.
- **Verified by:** `bash projects/agent-kit/tests/approval-holds.test.sh 2>&1 | tail -1` — строка кончается «0 провалов».

### 3. Спека, тексты эпика и общий итог

- **Steps:**
    1. Поддомен `plan-read/plan-claims`: заголовки сценариев заявлений, SC-AK-2188 переезжает заголовком
       Check: `! grep -qE '^### SC-AK-2188 ' docs/specs/agent-kit/turn-guards/plan-read/scenarios.md && grep -cE '^### SC-AK-(217[4-9]|2183|2188|233[345]) ' docs/specs/agent-kit/turn-guards/plan-read/plan-claims/scenarios.md` → = 11
    2. Сценарии и статьи переноса в `plan-read` и `push-ready`; SC-AK-2190 и SC-AK-2191 сняты
       Check: `! grep -qE '^### SC-AK-219[01] ' docs/specs/agent-kit/turn-guards/plan-read/scenarios.md && grep -cE '^### SC-AK-(232[2-9]|233[0-2]|233[6-9]) ' docs/specs/agent-kit/turn-guards/plan-read/scenarios.md` → = 15
    3. Правила `task-flow-plan` и словарь о тексте плана, SC-AK-1721 в `flow-script/step-mark`
       Check: `! grep -qF 'The effective text, named by its fingerprint' projects/agent-kit/assets/rules/task-flow-plan.md && ! grep -qF 'Not edited after it is written' projects/agent-kit/assets/docs/GLOSSARY.md && ! grep -qF 'an approval for another plan commit counts as none' docs/specs/agent-kit/turn-guards/flow-script/step-mark/scenarios.md && grep -c '^### SC-AK-1721 ' docs/specs/agent-kit/turn-guards/flow-script/step-mark/scenarios.md` → = 1
    4. Тексты эпика на `main`: план эпика с новым составом, разбор правил, два черновика и две записи архива
       Check: `test -f docs/plans/plan-approval-once-findings.md && test -f docs/specs/agent-kit/proposed/plan-window-last/spec.md && test -f docs/specs/agent-kit/proposed/plan-steps-one-reading/spec.md && test -f docs/archive/RT-3959-approval-holds-plan-text.md && test -f docs/archive/RT-3964-plan-claims-mechanics.md && ! grep -qE '^\| *[0-9]+ *\| RT-39(59|64) ' docs/plans/plan-approval-once.md && grep -cE '^\| *[0-9]+ *\| RT-(3977|3942|3960|3961|3962) ' docs/plans/plan-approval-once.md` → = 5
    5. Копии совпадают с пакетом, четыре набора плана кончаются без провалов
       Check: `set -o pipefail; pnpm run agent-kit:check >/dev/null 2>&1 && { VERBOSE=1 bash projects/agent-kit/tests/plan-claims.test.sh 2>&1 | tail -1; VERBOSE=1 bash projects/agent-kit/tests/approval-holds.test.sh 2>&1 | tail -1; VERBOSE=1 bash projects/agent-kit/tests/plan-revised.test.sh 2>&1 | tail -1; VERBOSE=1 bash projects/agent-kit/tests/plan-drift.test.sh 2>&1 | tail -1; } | grep -cE ': [0-9]+ ok, 0 провалов$'` → = 4
- **Readiness sign:** спека, правила и тексты эпика стоят на `main`, `agent-kit:check` проходит, четыре набора строки
  Input кончаются строкой «0 провалов».
- **Verified by:** `set -o pipefail; pnpm run agent-kit:check >/dev/null 2>&1 && { VERBOSE=1 bash projects/agent-kit/tests/plan-claims.test.sh 2>&1 | tail -1; VERBOSE=1 bash projects/agent-kit/tests/approval-holds.test.sh 2>&1 | tail -1; VERBOSE=1 bash projects/agent-kit/tests/plan-revised.test.sh 2>&1 | tail -1; VERBOSE=1 bash projects/agent-kit/tests/plan-drift.test.sh 2>&1 | tail -1; } | grep -cE ': [0-9]+ ok, 0 провалов$'` — число 4.

## What this work does not do

- Следующие задачи эпика — RT-3942, RT-3960, RT-3961, RT-3962 — берутся после того, как RT-3977 вольётся в `main`, и
  ветки их идут от `main`.
- Старая ветка эпика `RT-3958-plan-approval-once` в `main` не сливается. Её тексты переходят на `main` шагом 3.4,
  код — этапами 1 и 2.
- Повторное одобрение пересмотра ролями из RT-3934 не возвращается. Строку Sign держит страж через `ownerRevisions`.
- Наборы `flow-step-guard` (174 с), `task-flow-script` (79 с), `push-ready` (60 с), `plan-proof` (50 с),
  `task-flow-script-archive` (32 с) и `task-flow-script-steps` (23 с) не стоят в строке Input и в проверках шагов. Они
  идут в `pnpm run agent-kit:hooks` перед отправкой.
- Настройка `planRunLimitSeconds` в `.claude/rt-kit/checks.json` этого дерева не пишется: хватает 150 с по умолчанию.
