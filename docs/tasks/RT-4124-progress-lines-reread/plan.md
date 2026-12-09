# План

**Task:** RT-4124 · **Branch:** RT-4124-progress-lines-reread
**Behaviour:** unchanged — движок хода работы и тексты правил, кода приложений нет: «Задачей в этот эпик (Рекомендую)»
**Причина:** рассказ о работе в ходе работы читается движком как пересмотр плана, а превышения и снятия следа плана, которые набор всё равно потребует, правила не велят записать до чтения ролей — каждая поздняя строка сдвигает отпечаток плана и заставляет `qa-engineer` перечитать дифф — `docs/archive/RT-4118-push-ahead-edit-guard.md`, слово владельца «Задачей в этот эпик (Рекомендую)»

## Точки

- **A:** на RT-4118 `qa-engineer` перечитал дифф четыре лишних раза: пункт «Цена» со словами «отказ от» стал пересмотром плана, а превышение связей и нетронутый файл следа плана нашёл только набор перед пушем.
- **Эта задача доводит до:** пункт «Цена» план не пересматривает; правила велят закрыть превышения и след плана до первого чтения ролей и перечитывать дифф только после коммита, который двигает код или строку пересмотра. Метрика: перечтений диффа `qa-engineer` после первого круга на задачу — вниз.
- **Признак:** сценарий `SC-AK-2547` набора `projects/agent-kit/tests/plan-drift.test.sh` зелёный: действующий план с пунктом «Цена», где стоит «отказ от», равен плану без пересмотров, а строка «отказ от» вне «Цены» пересматривает. Сегодня сценария нет, и «Цена» пересматривает.

## След задачи

| Что | Где |
| --- | --- |
| Текст плана, источник (правится) | `projects/agent-kit/assets/task-flow/source/plan-text.mjs` |
| Текст плана, раскладка (правится) | `tools/task-flow/source/plan-text.mjs` |
| Набор сверки итога (правится) | `projects/agent-kit/tests/plan-drift.test.sh` |
| Сценарии сверки итога (правится) | `docs/specs/agent-kit/turn-guards/plan-read/plan-drift/scenarios.md` |
| Ловушки хода работы, источник (правится) | `projects/agent-kit/assets/pitfalls/task-flow-plan.md` |
| Ловушки хода работы, раскладка (правится) | `.claude/skills/task-flow-plan/pitfalls.md` |
| Правило цикла задачи (правится) | `.claude/skills/task-delivery-loop/SKILL.md` |
| Холодная часть правила цикла (правится) | `.claude/skills/task-delivery-loop/pitfalls.md` |
| План эпика (правится) | `docs/plans/post-049-fixes.md` |

## Решение

| Part | What is chosen |
| --- | --- |
| Modules | `projects/agent-kit/assets/task-flow/source/plan-text.mjs:overrunItems` — пропускает пункт, который начинается с `**Цена:**` или `**Price:**`; остальное не меняется |
| Dependencies | новых импортов нет; `effectivePlan` читают те же движки |
| Coupling | `projects/agent-kit/assets/task-flow/source/plan-text.mjs` исходящие 2 → 2 |
| Patterns | no pattern: одно условие в фильтре |
| Terms | новых слов нет: «действующий план» и «пересмотр» определены в спеке `plan-read` |
| Input | из хода работы: пункт «Цена» со словом снятия, пункт снятия вне «Цены», пункт «Отменено» со словом снятия. Новые: SC-AK-2547; `projects/agent-kit/tests/plan-drift.test.sh` |
| Bounds | «Отменено» по-прежнему пересматривает: отменённое решение может быть настоящим снятием; строки коммитов судятся как прежде; паттерн `task-delivery-loop-run` не растёт — он на 329 строках из 330 |
| Priority | простота над полнотой: одно имя пункта, без разбора смысла |
| Budget | `projects/agent-kit/assets/task-flow/source/plan-text.mjs` плюс 3; new code files: 0; new dependencies: 0 |

## Этапы

### 1. Пункт «Цена» не пересматривает план

- **Steps:**
    1. Движок пропускает пункт «Цена», сценарий держит это, ловушка пакета называет пункты хода работы
       Check: `set -o pipefail; grep -q '^### SC-AK-2547 ' docs/specs/agent-kit/turn-guards/plan-read/plan-drift/scenarios.md && [ "$(VERBOSE=1 bash projects/agent-kit/tests/plan-drift.test.sh 2>&1 | grep -c '^  ok   SC-AK-2547')" -ge 3 ] && grep -c 'An item of the decisions of the progress is read the same way' projects/agent-kit/assets/pitfalls/task-flow-plan.md` → = 1
    2. Раскладка несёт движок и ловушку
       Check: `pnpm -s run agent-kit:check >/dev/null 2>&1 && grep -c 'An item of the decisions of the progress is read the same way' .claude/skills/task-flow-plan/pitfalls.md` → = 1

### 2. Правило цикла: снятия до чтения, перечтение по делу

- **Steps:**
    1. Правило цикла велит перечитывать дифф после коммита кода или строки пересмотра, холодная часть велит закрыть превышения и след плана до чтения ролей
       Check: `[ "$(grep -c 'read anew after a commit that moves the code or a revision line' .claude/skills/task-delivery-loop/SKILL.md)" = 1 ] && grep -c 'rt_push_ready_unmet' .claude/skills/task-delivery-loop/pitfalls.md` → = 1

### 3. План эпика

- **Steps:**
    1. План эпика отмечает RT-4118 влитой и даёт признак RT-4124
       Check: `awk '/^\| 5 .*RT-4118.*\| влито/{a++} /^- \*\*B \(RT-4124\):\*\*.*SC-AK-2547/{b++} END{print (a && b) ? "ok" : "red a=" a+0 " b=" b+0}' docs/plans/post-049-fixes.md` → `ok`

Проверки сегодня красные: сценария SC-AK-2547 нет, фраз правил нет, план эпика `red a=0 b=0`. Номер сценария — следующий после наибольшего по всем веткам (2546 занят веткой RT-4093).
