# План

**Task:** RT-4093 · **Branch:** RT-4093-engine-names-misses
**Описание фичи:** не нужно — задача правит движок задач, хуки и тексты пакета правил; приложения и кит не меняются
**Behaviour:** changes
**Причина:** движок задач и хуки молчат о промахах отметок progress, переименованного шага CI, раздела передачи и вызова `gh` через переменную; находки об этом лежат текстом, который исполнитель может не прочесть (`docs/plans/ci-reuse-runner-work-findings.md`, находки #1–#3, #5, #16, #17 по таблице разбора) — слово владельца «мы должны полагаться в основном на скрипты и линтеры»

## Points

- **A:** в задачах RT-4075…RT-4077 progress закоммичен сразу со всеми `[x]`, и измеритель не нашёл версии с
  одним `[>]`; переименованный шаг CI дал две строки без слова «переименован»; раздел передачи остался в
  progress и ушёл в дифф первого круга; карта правил не потребовала правило хостинга у `$GH pr create` и у
  `GH_TOKEN=$(cat …) gh pr create`. На ветке RT-4093 до плана стоп-проверка назвала 25 файлов родителя «план
  не одобрен»: база ветки до своего плана — ветка эпика.
- **This task reaches:** каждый из этих промахов называет проверка в момент промаха и говорит, как пройти:
  команда `step` — до первой отметки шага, проверка набора — при правке конвейера, карта правил — при вызове
  клиента; #16 и #17 стоят в текстах пакета.
- **Sign:** сценарии SC-AK-2543…SC-AK-2546 и дополненный SC-AK-114 зелёные на ветке; живая проверка — те же
  наборы против проверок ветки RT-4092 дают провалы, вывод записан в ходе работы и в PR. Видят исполнитель и
  роли.
- **Milestone G of the epic:** из 17 находок 13 закрыты проверкой со сценарием; эта задача закрывает 4
  проверкой и 2 текстом (номера — таблица разбора `docs/tasks/RT-4093-engine-names-misses/grill.md`).
- **Metric:** отказы `plan-drift-stop` со словами «план не одобрен» на ветке задачи эпика до её плана — было
  1 (эта ветка, 25 файлов родителя), цель 0 на RT-4094; судит поиск строки в журнале сессии по дням её работы.

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | `projects/agent-kit/assets/checks/work-steps-lib.mjs:handoverMiss` — по тексту progress называет раздел передачи прошлой сессии; `projects/agent-kit/assets/checks/work-steps-lib.mjs:markMiss` — по версиям progress в коммитах после плана называет, что ни одна не несёт ровно одну отметку `[>]`; `projects/agent-kit/assets/checks/flow-step.mjs:measureStep` вызовы не меняются — команда `step N.M` отказывает по обеим с указанием, как пройти; `--done`, `--pr` и шаг этапа их не зовут; `projects/agent-kit/assets/checks/plan-drift.mjs:runDriftCommand` вызовы не меняются — `plan-diff-read` отказывает по `handoverMiss` для progress на HEAD; `tools/review-path.mjs` — вопрос пути перед кругом ревью отказывает по `handoverMiss` для progress на диске, до файла диффа круга; `projects/agent-kit/assets/checks/plan-drift.mjs:baseOf` — до своего плана ветка-ребёнок не выкидывает родителя, стоящего на HEAD; `projects/agent-kit/assets/checks/check-push-gate.mjs` — необъявленный шаг и устаревшее объявление один к одному идут одной строкой «renamed»; `projects/agent-kit/assets/defaults/gate-map.sh:rt_gate_invokes` — вызов клиента через переменную с `GH` в имени, через `command` и с префиксом `VAR=$(…)` судится как `gh` |
| Dependencies | `flow-step.mjs` берёт `handoverMiss` и `markMiss` из `work-steps-lib.mjs`, который уже импортирует, и подаёт им текст и версии progress своим источником `git`; обе диск не читают; `tools/review-path.mjs` берёт `handoverMiss` из разложенной копии `tools/work-steps-lib.mjs`; условие отметки повторяет `measure/progress.mjs:mirrors`, а не импортирует его: проверки пакета не берут измерители, их копии лежат по другим путям; `plan-drift.mjs`, `check-push-gate.mjs` и `gate-map.sh` новых импортов не берут; сети нет |
| Coupling | `projects/agent-kit/assets/checks/flow-step.mjs` исходящие 2 → 2; `projects/agent-kit/assets/checks/work-steps-lib.mjs` исходящие 0 → 0; `tools/review-path.mjs` исходящие 2 → 3; `projects/agent-kit/assets/checks/plan-drift.mjs` исходящие 1 → 1; `projects/agent-kit/assets/checks/check-push-gate.mjs` исходящие 2 → 2; циклов нет; импортов мимо входа нет |
| Patterns | Adapter — `projects/agent-kit/assets/defaults/gate-map.sh:rt_gate_invokes`, вызов клиента приводится к `gh` на входе один раз; отброшено: правка каждого узора. Dependency Inversion — `projects/agent-kit/assets/checks/work-steps-lib.mjs:markMiss`, текст и версии progress приходят аргументом, решение проверяется без git; отброшено: чтение git в самой функции. паттерна нет для остального: условие в уже стоящей функции и одна пара строк в уже стоящем отказе |
| Terms | новых слов нет: «раздел передачи», «отметка шага», «шаг конвейера» стоят в спеках `docs/specs/agent-kit/` |
| Input | из коммитов ветки, файла конвейера, настройки набора и команд исполнителя. `step N.M` при progress на диске с разделом «Handover of the session» или «Передача захода» — отказ, без раздела — как раньше; `plan-diff-read` при таком разделе в progress на HEAD и `node tools/review-path.mjs --base …` при нём на диске — отказ, без раздела — как раньше; `review-path --plan`, `--check` и `--roles` — как раньше; случаи «handover section on disk» в `tools/tests/review-path.test.sh`: отказ `--base` при разделе, молчание без него и в трёх других режимах; порядок, что `review-path` зовут до файла диффа круга, держит паттерн цикла задачи, не страж. `step N.M`, когда ни одна версия progress после плана в коммитах не несёт ровно одну `[>]`: закоммичены только все `[x]`, только `[ ]` или progress нет в коммитах, — отказ; фикстуры `flow-stage.test.sh` и `tf_legacy` в `task-flow-script-steps.test.sh` до правки мерили шаг без progress в коммитах и правкой коммитят его с одной `[>]` «закоммить progress с первым шагом на `[>]`»; есть коммит с одним `[>]`, а позже все `[x]` — как раньше; ветка из `words.legacyBranches` — как раньше; `step --done`, `step --done --pr` и `step N` этапа — как раньше. Ветка без своего плана, родитель на HEAD на сервере — база родитель; ребёнок впереди HEAD — не база. Один шаг без объявления и одно устаревшее объявление — строка «renamed»; два и одно — прежние строки. `$GH pr create`, `"$GH" pr edit 1`, `${GH:-gh} pr merge 1`, `GH_TOKEN=$(cat ~/t) gh pr create`, `GH_TOKEN="$(cat ~/t)" /opt/homebrew/bin/gh pr create`, `command gh pr create` — правило хостинга; `echo $GH`, `GH=1 make` — нет; `command git push` и `X=$(y) git push` — правило отправки, как у `git push`. новые: SC-AK-2543…SC-AK-2546; SC-AK-114 дополнен; `projects/agent-kit/tests/step-progress-miss.test.sh`, `projects/agent-kit/tests/plan-drift-base.test.sh`, `projects/agent-kit/tests/checks-push-gate.test.sh`, `projects/agent-kit/tests/skill-gate-gh.test.sh` |
| Bounds | выходы движка, форма progress, файл конвейера, `checks.json` и узоры карты не меняются; приведение вызова в `rt_gate_invokes` действует на все узоры: `command` и префикс `VAR=$(…)` перед git, az и prisma судятся как сам вызов; раздел передачи пишет хук, как раньше; копии в `tools/` и `.claude/` правит только раскладка; сети нет |
| Priority | отказ в момент промаха дороже отказа в наборе: отметки progress судит `step N.M` до первой отметки; раздел передачи — `step N.M` в этапах, `review-path` перед файлом диффа каждого круга, после последнего шага тоже, и `plan-diff-read` перед отправкой; ложный отказ дороже пропуска: «renamed» — только при паре один к одному. #16 и #17 — текстом: находка приходит ответом роли в разговоре, а посылка эпика — словами плана; у обоих нет формы файла, которую судит проверка |
| Budget | `projects/agent-kit/assets/checks/flow-step.mjs` до 494 строк; `projects/agent-kit/assets/checks/work-steps-lib.mjs` плюс 16; `tools/review-path.mjs` плюс 6; `projects/agent-kit/assets/checks/plan-drift.mjs` плюс 14; `projects/agent-kit/assets/checks/check-push-gate.mjs` плюс 12; `projects/agent-kit/assets/defaults/gate-map.sh` плюс 6; новых файлов кода: 0; новых зависимостей: 0 |

## Task footprint

| What | Where |
| --- | --- |
| Команда шага (правится) | `projects/agent-kit/assets/checks/flow-step.mjs`, `projects/agent-kit/assets/checks/work-steps-lib.mjs` |
| Ветка против плана (правится) | `projects/agent-kit/assets/checks/plan-drift.mjs` |
| Вопрос пути ревью (правится) | `tools/review-path.mjs`, `tools/tests/review-path.test.sh` |
| Проверка набора (правится) | `projects/agent-kit/assets/checks/check-push-gate.mjs` |
| Карта правил (правится) | `projects/agent-kit/assets/defaults/gate-map.sh` |
| Тексты (правится) | `projects/agent-kit/assets/pitfalls/task-flow-archive.md`, `projects/agent-kit/assets/patterns/epic-flow-declare.md` |
| Сценарии (правится) | `projects/agent-kit/tests/flow-stage.test.sh`, `projects/agent-kit/tests/task-flow-script-steps.test.sh`, `projects/agent-kit/tests/step-progress-miss.test.sh`, `projects/agent-kit/tests/plan-drift-base.test.sh`, `projects/agent-kit/tests/checks-push-gate.test.sh`, `projects/agent-kit/tests/skill-gate-gh.test.sh` |
| Спеки сценариев (правится) | `docs/specs/agent-kit/turn-guards/flow-script/step-mark/scenarios.md` — SC-AK-2543, SC-AK-2544; `docs/specs/agent-kit/turn-guards/plan-read/plan-drift/scenarios.md` — SC-AK-2546; `docs/specs/agent-kit/rule-gate/scenarios.md` — SC-AK-2545; `docs/specs/agent-kit/delivery-gate/scenarios.md` — SC-AK-114, не больше двух строк |
| Разложенные копии (правится раскладкой) | `tools/flow-step.mjs`, `tools/work-steps-lib.mjs`, `tools/plan-drift.mjs`, `tools/check-push-gate.mjs`, `.claude/rt-kit/defaults/gate-map.sh`, `.claude/skills/task-flow-archive/pitfalls.md`, `.claude/skills/epic-flow-declare/SKILL.md` |
| Находки | `docs/plans/ci-reuse-runner-work-findings.md` |

## Stages

### 1. Команда шага и база ветки

- **Steps:**
    1. Команда шага и чтение диффа отказывают при разделе передачи, команда шага — при progress без отметки `[>]` в коммитах
       Check: `set -o pipefail; grep -q 'SC-AK-2543' projects/agent-kit/tests/step-progress-miss.test.sh && grep -q 'SC-AK-2544' projects/agent-kit/tests/step-progress-miss.test.sh && bash projects/agent-kit/tests/task-flow-script-steps.test.sh >/dev/null && bash projects/agent-kit/tests/task-flow-script-rerun.test.sh >/dev/null && bash projects/agent-kit/tests/flow-stage.test.sh >/dev/null && bash projects/agent-kit/tests/plan-drift.test.sh >/dev/null && bash projects/agent-kit/tests/step-progress-miss.test.sh | tail -1` → /: ([6-9]|[1-9][0-9]) ok, 0 провалов$/
    2. Ветка без своего плана судится против родителя на HEAD
       Check: `set -o pipefail; grep -q 'SC-AK-2546' projects/agent-kit/tests/plan-drift-base.test.sh && bash projects/agent-kit/tests/plan-drift.test.sh >/dev/null && bash projects/agent-kit/tests/plan-drift-base.test.sh | tail -1` → /: (1[1-9]|[2-9][0-9]) ok, 0 провалов$/
    3. Вопрос пути перед кругом ревью отказывает при разделе передачи на диске; раскладка `work-steps-lib.mjs` идёт до правки `review-path.mjs`
       Check: `set -o pipefail; grep -q 'handoverMiss' tools/work-steps-lib.mjs && grep -q 'handover section on disk' tools/tests/review-path.test.sh && bash tools/tests/review-path.test.sh | tail -1` → /: (2(0[9]|[1-9][0-9])|[3-9][0-9][0-9]) ok, 0 failures$/
- **Readiness sign:** промах progress, раздела передачи и базы назван проверкой с формой, которая проходит.
- **Verified by:** наборы пакета.

### 2. Проверка набора и карта правил

- **Steps:**
    1. Переименованный шаг конвейера назван одной строкой
       Check: `set -o pipefail; grep -q 'SC-AK-114 — .*renamed' projects/agent-kit/tests/checks-push-gate.test.sh && bash projects/agent-kit/tests/checks-push-gate.test.sh | tail -1` → /: (2[5-9]|[3-9][0-9]) ok, 0 провалов$/
    2. Вызов клиента через переменную, `command` и префикс с `$(…)` требует правило хостинга
       Check: `set -o pipefail; grep -q 'SC-AK-2545' projects/agent-kit/tests/skill-gate-gh.test.sh && bash projects/agent-kit/tests/skill-gate-gh.test.sh | tail -1` → /: ([8-9]|[1-9][0-9]) ok, 0 провалов$/
- **Readiness sign:** обе проверки называют промах сами.
- **Verified by:** наборы пакета.

### 3. Тексты, спеки и раскладка

- **Steps:**
    1. Находки после открытия PR идут веткой следующей задачи
       Check: `grep -c -e 'go by the branch of the next task' -e 'once the PR is open' projects/agent-kit/assets/pitfalls/task-flow-archive.md` → = 2
    2. Посылка эпика сверяется с настройкой шага
       Check: `grep -c -e 'the setting of the step and the' -e 'before its card' projects/agent-kit/assets/patterns/epic-flow-declare.md` → = 2
    3. Четыре сценария стоят в спеках, закоммиченных до проверки
       Check: `set -o pipefail; git grep -hoE '### SC-AK-254[3-6]' -- docs/specs/agent-kit | sort -u | wc -l` → = 4
    4. Копии разложены и аудит раскладки зелёный
       Check: `pnpm run agent-kit:check` → exit 0
- **Readiness sign:** тексты стоят в пакете, спеки называют каждый новый сценарий, копии совпадают с пакетом.
- **Verified by:** проверки шагов.

## What counts as done

- Все шаги совпали по `step N.M`.
- Сценарии SC-AK-2543…SC-AK-2546 и дополненный SC-AK-114 стоят в спеках и в наборах, наборы зелёные.
- Живая проверка: новые наборы против проверок ветки RT-4092 дают провалы; вывод записан в ходе работы и в PR.
  Шаг её не меряет: шаги судят ветку, а «красное до» — код родителя.
- `pnpm run agent-kit:check` зелёный после раскладки.
