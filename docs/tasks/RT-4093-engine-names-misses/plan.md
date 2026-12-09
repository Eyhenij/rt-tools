# План

**Task:** RT-4093 · **Branch:** RT-4093-engine-names-misses
**Описание фичи:** не нужно — задача правит движок задач, хуки и тексты пакета правил; приложения и кит не меняются
**Behaviour:** changes
**Причина:** движок задач и хуки молчат о промахах отметок progress, переименованного шага CI, раздела передачи и вызова `gh` через переменную; находки об этом лежат текстом, который исполнитель может не прочесть (`docs/plans/ci-reuse-runner-work-findings.md`, находки #1–#3, #5, #16, #17 по таблице разбора) — слово владельца «мы должны полагаться в основном на скрипты и линтеры»

## Points

- **A:** в задачах RT-4075…RT-4077 progress закоммичен сразу со всеми `[x]`, и измеритель не нашёл версии с
  одним `[>]`; переименованный шаг CI дал две строки без слова «переименован»; раздел передачи остался в
  progress и ушёл в дифф первого круга; карта правил не потребовала правило хостинга у `$GH pr create`. На
  ветке RT-4093 до плана стоп-проверка назвала 25 файлов родителя «план не одобрен»: база ветки до своего
  плана — ветка эпика.
- **This task reaches:** каждый из этих промахов называет проверка движка или хука в момент промаха и
  говорит, как пройти; #16 и #17 стоят в текстах пакета.
- **Sign:** сценарии SC-AK-2543…SC-AK-2546 и дополненный SC-AK-114 зелёные на ветке; живая проверка — те же
  наборы против проверок ветки RT-4092 дают провалы, вывод записан в ходе работы и в PR. Видят исполнитель
  и роли.
- **Milestone G of the epic:** из 17 находок 13 закрыты проверкой со сценарием; эта задача закрывает 4
  проверкой и 2 текстом (номера — таблица разбора `docs/tasks/RT-4093-engine-names-misses/grill.md`).
- **Metric:** самая длинная серия отказов `plan-drift-stop` на задачу — было 3 (RT-4075…RT-4077,
  `node tools/plan-window-count.mjs --since 2026-12-09 --until 2026-12-10`), цель не больше 1 на RT-4094.

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | `projects/agent-kit/assets/task-flow/measure/progress.mjs:gaps` — почему выход `mirrors` не выполнен: версия progress после плана с теми же шагами без отметки `[>]`; `projects/agent-kit/assets/task-flow/flow.js:measure` — строка `progress.gaps` рядом с `mirrors`; `projects/agent-kit/assets/checks/plan-drift.mjs:baseOf` — до своего плана ветка-ребёнок не выкидывает родителя, стоящего на HEAD; `projects/agent-kit/assets/checks/plan-drift.mjs:taskFault` — в наборе отказ, пока в progress стоит раздел передачи; `projects/agent-kit/assets/checks/check-push-gate.mjs` — необъявленный шаг и устаревшее объявление идут одной строкой «переименован»; `projects/agent-kit/assets/defaults/gate-map.sh:rt_gate_invokes` — вызов клиента через `$GH`, `${GH}`, `"$GH"` судится как `gh` |
| Dependencies | `progress.mjs` берёт `sameSteps` из `text.mjs`, как раньше; `plan-drift.mjs` читает progress своим git; `check-push-gate.mjs` и `gate-map.sh` новых импортов не берут; сети нет |
| Coupling | `projects/agent-kit/assets/task-flow/measure/progress.mjs` исходящие 1 → 1; `projects/agent-kit/assets/checks/plan-drift.mjs` исходящие 1 → 1; `projects/agent-kit/assets/checks/check-push-gate.mjs` исходящие 2 → 2; `projects/agent-kit/assets/task-flow/flow.js` исходящие 0 → 0; циклов нет; импортов мимо входа нет |
| Patterns | Таблица строк — `projects/agent-kit/assets/task-flow/flow.js:measure`, новый ответ движка — новая строка с правом `gaps`, как у `design`; отброшено: текст в отказе `turn-exit-guard`. Adapter — `projects/agent-kit/assets/defaults/gate-map.sh:rt_gate_invokes`, имя клиента в переменной приводится к `gh` на входе; отброшено: правка каждого узора |
| Terms | новых слов нет: «раздел передачи», «отметка шага», «шаг конвейера» стоят в спеках `docs/specs/agent-kit/` |
| Input | из коммитов ветки, файла конвейера, настройки набора и команд исполнителя. progress после плана со всеми `[x]` и без `[>]` — назван, с одним `[>]` — молчание. Ветка без своего плана, родитель на HEAD на сервере — база родитель; ребёнок впереди HEAD — не база. progress с разделом «Handover of the session» в наборе — отказ, без раздела — молчание; вне набора — молчание. Один шаг без объявления и одно устаревшее объявление — строка «переименован»; два и одно — прежние строки. `$GH pr create`, `${GH} pr merge`, `"$GH" api -X PATCH …/pulls/1` — правило хостинга; `echo $GH` и `GH=1 make` — нет. новые: SC-AK-2543…SC-AK-2546; SC-AK-114 дополнен; `projects/agent-kit/tests/progress-gaps.test.sh`, `projects/agent-kit/tests/plan-drift-base.test.sh`, `projects/agent-kit/tests/plan-drift-handover.test.sh`, `projects/agent-kit/tests/checks-push-gate.test.sh`, `projects/agent-kit/tests/skill-gate-gh.test.sh` |
| Bounds | выходы движка, форма progress, файл конвейера, `checks.json` и узоры карты не меняются; раздел передачи пишет хук, как раньше; копии в `tools/` и `.claude/` правит только раскладка; сети нет |
| Priority | ложный отказ дороже пропуска: отказ раздела передачи только в наборе, «переименован» — только при паре один к одному; простота над полнотой |
| Budget | `projects/agent-kit/assets/task-flow/measure/progress.mjs` плюс 16; `projects/agent-kit/assets/task-flow/flow.js` плюс 1; `projects/agent-kit/assets/checks/plan-drift.mjs` плюс 8; `projects/agent-kit/assets/checks/check-push-gate.mjs` плюс 12; `projects/agent-kit/assets/defaults/gate-map.sh` плюс 3; новых файлов кода: 0; новых зависимостей: 0 |

## Task footprint

| What | Where |
| --- | --- |
| Измеритель progress (правится) | `projects/agent-kit/assets/task-flow/measure/progress.mjs`, `projects/agent-kit/assets/task-flow/flow.js` |
| Ветка против плана (правится) | `projects/agent-kit/assets/checks/plan-drift.mjs` |
| Проверка набора (правится) | `projects/agent-kit/assets/checks/check-push-gate.mjs` |
| Карта правил (правится) | `projects/agent-kit/assets/defaults/gate-map.sh` |
| Тексты (правится) | `projects/agent-kit/assets/pitfalls/task-flow-archive.md`, `projects/agent-kit/assets/patterns/epic-flow-declare.md` |
| Сценарии (правится) | `projects/agent-kit/tests/progress-gaps.test.sh`, `projects/agent-kit/tests/plan-drift-base.test.sh`, `projects/agent-kit/tests/plan-drift-handover.test.sh`, `projects/agent-kit/tests/checks-push-gate.test.sh`, `projects/agent-kit/tests/skill-gate-gh.test.sh` |
| Спеки сценариев (правится) | `docs/specs/agent-kit/turn-guards/flow-script/step-mark/scenarios.md`, `docs/specs/agent-kit/turn-guards/plan-read/plan-drift/scenarios.md`, `docs/specs/agent-kit/delivery-gate/scenarios.md`, `docs/specs/agent-kit/rule-gate/scenarios.md` |
| Разложенные копии (правится раскладкой) | `tools/task-flow/measure/progress.mjs`, `tools/task-flow/flow.js`, `tools/plan-drift.mjs`, `tools/check-push-gate.mjs`, `.claude/rt-kit/defaults/gate-map.sh`, `.claude/skills/task-flow-archive/pitfalls.md`, `.claude/skills/epic-flow-declare/SKILL.md` |
| Находки | `docs/plans/ci-reuse-runner-work-findings.md` |

## Stages

### 1. Движок и стоп-проверка называют промахи progress и базы

- **Steps:**
    1. Выход `mirrors` называет версию progress без отметки `[>]`
       Check: `set -o pipefail; grep -q 'SC-AK-2543' projects/agent-kit/tests/progress-gaps.test.sh && bash projects/agent-kit/tests/progress-gaps.test.sh | tail -1` → /: ([3-9]|[1-9][0-9]) ok, 0 провалов$/
    2. Ветка без своего плана судится против родителя на HEAD
       Check: `set -o pipefail; grep -q 'SC-AK-2546' projects/agent-kit/tests/plan-drift-base.test.sh && bash projects/agent-kit/tests/plan-drift.test.sh >/dev/null && bash projects/agent-kit/tests/plan-drift-base.test.sh | tail -1` → /: (1[1-9]|[2-9][0-9]) ok, 0 провалов$/
    3. Набор отказывает, пока в progress стоит раздел передачи
       Check: `set -o pipefail; grep -q 'SC-AK-2544' projects/agent-kit/tests/plan-drift-handover.test.sh && bash projects/agent-kit/tests/plan-drift-handover.test.sh | tail -1` → /: ([3-9]|[1-9][0-9]) ok, 0 провалов$/
- **Readiness sign:** промах progress, базы и раздела передачи назван проверкой с формой, которая проходит.
- **Verified by:** наборы пакета.

### 2. Проверка набора и карта правил

- **Steps:**
    1. Переименованный шаг конвейера назван одной строкой
       Check: `set -o pipefail; grep -q 'renamed' projects/agent-kit/assets/checks/check-push-gate.mjs && bash projects/agent-kit/tests/checks-push-gate.test.sh | tail -1` → /: (2[5-9]|[3-9][0-9]) ok, 0 провалов$/
    2. Вызов клиента через переменную требует правило хостинга
       Check: `set -o pipefail; grep -q 'SC-AK-2545' projects/agent-kit/tests/skill-gate-gh.test.sh && bash projects/agent-kit/tests/skill-gate-gh.test.sh | tail -1` → /: ([5-9]|[1-9][0-9]) ok, 0 провалов$/
- **Readiness sign:** обе проверки называют промах сами.
- **Verified by:** наборы пакета.

### 3. Тексты, спеки и раскладка

- **Steps:**
    1. Находки после открытия PR идут веткой следующей задачи
       Check: `grep -c 'go by the branch of the next task' projects/agent-kit/assets/pitfalls/task-flow-archive.md` → = 1
    2. Посылка эпика сверяется с настройкой шага
       Check: `grep -c 'the setting of the step and the' projects/agent-kit/assets/patterns/epic-flow-declare.md` → = 1
    3. Четыре сценария стоят в спеках
       Check: `set -o pipefail; git grep -hoE '### SC-AK-254[3-6]' -- docs/specs/agent-kit | sort -u | wc -l` → = 4
    4. Копии разложены и аудит раскладки зелёный
       Check: `pnpm run agent-kit:check` → exit 0
- **Readiness sign:** тексты стоят в пакете, спеки называют каждый новый сценарий, копии совпадают с пакетом.
- **Verified by:** проверки шагов.

## What counts as done

- Все шаги совпали по `step N.M`.
- Сценарии SC-AK-2543…SC-AK-2546 и дополненный SC-AK-114 стоят в спеках и в наборах, наборы зелёные.
- Живая проверка: новые наборы против проверок ветки RT-4092 дают провалы; вывод записан в ходе работы и в PR.
- `pnpm run agent-kit:check` зелёный после раскладки.
