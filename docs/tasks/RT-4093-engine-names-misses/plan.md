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
| Modules | `projects/agent-kit/assets/checks/flow-step.mjs:prepareStep` — команда `step` отказывает, пока в progress стоит раздел передачи прошлой сессии, и пока ни одна версия progress после плана в коммитах не несёт ровно одну отметку `[>]`; отказ называет, как пройти; `projects/agent-kit/assets/checks/plan-drift.mjs:baseOf` — до своего плана ветка-ребёнок не выкидывает родителя, стоящего на HEAD; `projects/agent-kit/assets/checks/check-push-gate.mjs` — необъявленный шаг и устаревшее объявление один к одному идут одной строкой «renamed»; `projects/agent-kit/assets/defaults/gate-map.sh:rt_gate_invokes` — вызов клиента через переменную с `GH` в имени, через `command` и с префиксом `VAR=$(…)` судится как `gh` |
| Dependencies | `flow-step.mjs` читает коммиты источником `git`, который уже получает; `plan-drift.mjs`, `check-push-gate.mjs` и `gate-map.sh` новых импортов не берут; сети нет |
| Coupling | `projects/agent-kit/assets/checks/flow-step.mjs` исходящие 2 → 2; `projects/agent-kit/assets/checks/plan-drift.mjs` исходящие 1 → 1; `projects/agent-kit/assets/checks/check-push-gate.mjs` исходящие 2 → 2; циклов нет; импортов мимо входа нет |
| Patterns | Adapter — `projects/agent-kit/assets/defaults/gate-map.sh:rt_gate_invokes`, вызов клиента приводится к `gh` на входе один раз; отброшено: правка каждого узора. паттерна нет для остального: два условия в уже стоящей функции и одна пара строк в уже стоящем отказе |
| Terms | новых слов нет: «раздел передачи», «отметка шага», «шаг конвейера» стоят в спеках `docs/specs/agent-kit/` |
| Input | из коммитов ветки, файла конвейера, настройки набора и команд исполнителя. `step N.M` при progress с разделом «Handover of the session» или «Передача захода» — отказ, без раздела — как раньше. `step N.M`, когда progress после плана закоммичен только со всеми `[x]` или без отметок, — отказ; есть коммит с одним `[>]`, а позже все `[x]` — как раньше. Ветка без своего плана, родитель на HEAD на сервере — база родитель; ребёнок впереди HEAD — не база. Один шаг без объявления и одно устаревшее объявление — строка «renamed»; два и одно — прежние строки. `$GH pr create`, `"$GH" pr edit 1`, `${GH:-gh} pr merge 1`, `GH_TOKEN=$(cat ~/t) gh pr create`, `GH_TOKEN="$(cat ~/t)" /opt/homebrew/bin/gh pr create`, `command gh pr create` — правило хостинга; `echo $GH`, `GH=1 make` — нет. новые: SC-AK-2543…SC-AK-2546; SC-AK-114 дополнен; `projects/agent-kit/tests/step-progress-miss.test.sh`, `projects/agent-kit/tests/plan-drift-base.test.sh`, `projects/agent-kit/tests/checks-push-gate.test.sh`, `projects/agent-kit/tests/skill-gate-gh.test.sh` |
| Bounds | выходы движка, форма progress, файл конвейера, `checks.json` и узоры карты не меняются; раздел передачи пишет хук, как раньше; копии в `tools/` и `.claude/` правит только раскладка; сети нет |
| Priority | отказ в момент промаха дороже отказа в наборе: раздел передачи и отметки progress судит `step`, первая команда работы после передачи и перед первой отметкой; ложный отказ дороже пропуска: «renamed» — только при паре один к одному. #16 и #17 — текстом: находка приходит ответом роли в разговоре, а посылка эпика — словами плана; у обоих нет формы файла, которую судит проверка |
| Budget | `projects/agent-kit/assets/checks/flow-step.mjs` до 498 строк; `projects/agent-kit/assets/checks/plan-drift.mjs` плюс 8; `projects/agent-kit/assets/checks/check-push-gate.mjs` плюс 12; `projects/agent-kit/assets/defaults/gate-map.sh` плюс 6; новых файлов кода: 0; новых зависимостей: 0 |

## Task footprint

| What | Where |
| --- | --- |
| Команда шага (правится) | `projects/agent-kit/assets/checks/flow-step.mjs` |
| Ветка против плана (правится) | `projects/agent-kit/assets/checks/plan-drift.mjs` |
| Проверка набора (правится) | `projects/agent-kit/assets/checks/check-push-gate.mjs` |
| Карта правил (правится) | `projects/agent-kit/assets/defaults/gate-map.sh` |
| Тексты (правится) | `projects/agent-kit/assets/pitfalls/task-flow-archive.md`, `projects/agent-kit/assets/patterns/epic-flow-declare.md` |
| Сценарии (правится) | `projects/agent-kit/tests/step-progress-miss.test.sh`, `projects/agent-kit/tests/plan-drift-base.test.sh`, `projects/agent-kit/tests/checks-push-gate.test.sh`, `projects/agent-kit/tests/skill-gate-gh.test.sh` |
| Спеки сценариев (правится) | `docs/specs/agent-kit/turn-guards/flow-script/step-mark/scenarios.md` — SC-AK-2543, SC-AK-2544; `docs/specs/agent-kit/turn-guards/plan-read/plan-drift/scenarios.md` — SC-AK-2546; `docs/specs/agent-kit/rule-gate/scenarios.md` — SC-AK-2545; `docs/specs/agent-kit/delivery-gate/scenarios.md` — SC-AK-114, не больше двух строк |
| Разложенные копии (правится раскладкой) | `tools/flow-step.mjs`, `tools/plan-drift.mjs`, `tools/check-push-gate.mjs`, `.claude/rt-kit/defaults/gate-map.sh`, `.claude/skills/task-flow-archive/pitfalls.md`, `.claude/skills/epic-flow-declare/SKILL.md` |
| Находки | `docs/plans/ci-reuse-runner-work-findings.md` |

## Stages

### 1. Команда шага и база ветки

- **Steps:**
    1. Команда шага отказывает при разделе передачи и при progress без отметки `[>]` в коммитах
       Check: `set -o pipefail; grep -q 'SC-AK-2543' projects/agent-kit/tests/step-progress-miss.test.sh && grep -q 'SC-AK-2544' projects/agent-kit/tests/step-progress-miss.test.sh && bash projects/agent-kit/tests/task-flow-script-steps.test.sh >/dev/null && bash projects/agent-kit/tests/step-progress-miss.test.sh | tail -1` → /: ([6-9]|[1-9][0-9]) ok, 0 провалов$/
    2. Ветка без своего плана судится против родителя на HEAD
       Check: `set -o pipefail; grep -q 'SC-AK-2546' projects/agent-kit/tests/plan-drift-base.test.sh && bash projects/agent-kit/tests/plan-drift.test.sh >/dev/null && bash projects/agent-kit/tests/plan-drift-base.test.sh | tail -1` → /: (1[1-9]|[2-9][0-9]) ok, 0 провалов$/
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
       Check: `grep -c -e 'go by the branch of the next task' -e 'after the PR opens' projects/agent-kit/assets/pitfalls/task-flow-archive.md` → = 2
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
