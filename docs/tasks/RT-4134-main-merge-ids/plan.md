# План

**Task:** RT-4134 · **Branch:** RT-4134-main-merge-ids
**Путь:** полный · 60 строк · правится паттерн правил `task-delivery-loop-ship` и карта охраны
**Behaviour:** unchanged — меняются номера сценариев, текст шага 13 паттерна и паттерн, который карта охраны требует при открытии PR: «останови прогон и исправь конфликты в пр»
**Причина:** слияние главной в ветку эпика свело одинаковые номера сценариев двух эпиков и оставило работу эпика над открытием PR (текст шага 13 и маршрут охраны) нацеленной на паттерн, который главная разделила — `.claude/rt-kit/assignments.md`, слово владельца «останови прогон и исправь конфликты в пр»

## Точки

- **A:** `node tools/check-specs.mjs` называет четыре занятых номера SC-AK-2543, SC-AK-2544, SC-AK-2545, SC-AK-2547 и выходит с кодом 1; шаг 13 паттерна `task-delivery-loop-ship` не называет метки из карточки; карта охраны на открытие PR требует `task-delivery-loop-run`, где вызова открытия больше нет.
- **Эта задача доводит до:** ветка эпика с этой задачей сливается с главной без конфликта и проходит проверку спек; сценарии эпика стоят на SC-AK-2551…SC-AK-2554; открытие PR приносит паттерн `task-delivery-loop-ship` с правками эпика. PR эпика #4133 открывает снова ход эпика после слияния этой задачи: план эпика называет этот шаг.
- **Признак:** `node tools/check-specs.mjs` → exit 0; сегодня exit 1.
- **Веха G эпика:** эпик влит в главную ветку, пакет правил выпущен выше 0.49.0.
- **Метрика:** нет: ремонт слияния главной.

## След задачи

| Что | Где |
| --- | --- |
| Спека копии под набором (правится) | `docs/specs/agent-kit/push-ahead-copy/scenarios.md` |
| Привязка спеки копии (правится) | `docs/specs/agent-kit/push-ahead-copy/implementation.md` |
| Набор охраны правки под набором (правится) | `projects/agent-kit/tests/push-ahead-edit-guard.test.sh` |
| Спека сверки (правится) | `docs/specs/agent-kit/turn-guards/plan-read/plan-drift/scenarios.md` |
| Привязка спеки сверки (правится) | `docs/specs/agent-kit/turn-guards/plan-read/plan-drift/implementation.md` |
| Сценарии сверки (правится) | `projects/agent-kit/tests/cause-steps.test.sh` |
| Паттерн закрытия (правится) | `.claude/skills/task-delivery-loop-ship/SKILL.md` |
| Карта охраны правил (правится) | `.claude/rt-kit/gate-map.sh` |
| Набор карты охраны цикла (правится) | `tools/tests/gate-map-loop.test.sh` |
| План эпика (правится) | `docs/plans/post-049-fixes.md` |

## Решение

Решения нет: меняются номера сценариев, текст паттерна и имя паттерна в одной ветке карты, кода и символов не прибавляется.

## Этапы

### 1. Номера, паттерн и маршрут

- **Steps:**
    1. Прежние номера эпика ушли из его спек и наборов
       Check: `bash -c '! grep -qE "SC-AK-254[3457]" docs/specs/agent-kit/push-ahead-copy/scenarios.md docs/specs/agent-kit/push-ahead-copy/implementation.md docs/specs/agent-kit/turn-guards/plan-read/plan-drift/scenarios.md docs/specs/agent-kit/turn-guards/plan-read/plan-drift/implementation.md projects/agent-kit/tests/push-ahead-edit-guard.test.sh projects/agent-kit/tests/cause-steps.test.sh'` → exit 0
    2. Наборы эпика зелёные на новых номерах по соответствию разбора
       Check: `set -o pipefail; bash projects/agent-kit/tests/push-ahead-edit-guard.test.sh 2>&1 | tail -1 | grep -q ' 0 провалов$' && bash projects/agent-kit/tests/cause-steps.test.sh 2>&1 | tail -1 | grep -q ' 0 провалов$' && grep -q 'SC-AK-2551' projects/agent-kit/tests/push-ahead-edit-guard.test.sh && grep -q 'SC-AK-2552' projects/agent-kit/tests/push-ahead-edit-guard.test.sh && grep -q 'SC-AK-2553' projects/agent-kit/tests/cause-steps.test.sh && grep -c 'SC-AK-2554' projects/agent-kit/tests/cause-steps.test.sh` → >= 1
    3. План эпика называет номера RT-4127 поштучно, задачу RT-4134, повторное открытие PR и запас номеров
       Check: `bash -c 'grep -q "SC-AK-2548, SC-AK-2549, SC-AK-2550, SC-AK-2554" docs/plans/post-049-fixes.md && grep -q "RT-4134 —" docs/plans/post-049-fixes.md && grep -q "#4133 открывается снова" docs/plans/post-049-fixes.md && grep -q "Запас номеров сценариев" docs/plans/post-049-fixes.md && ! grep -q "SC-AK-2547" docs/plans/post-049-fixes.md'` → exit 0
    4. Шаг 13 паттерна закрытия несёт правки эпика
       Check: `set -o pipefail; awk '/^## 13\. The PR/{on=1;next} /^## /{on=0} on' .claude/skills/task-delivery-loop-ship/SKILL.md | grep -c -e 'the labels are read from the card inside the call' -e 'reply word for word' -e 'gh api repos/Eyhenij/rt-tools/issues/N --jq '` → >= 3
    5. Открытие PR приносит паттерн закрытия
       Check: `set -o pipefail; bash tools/tests/gate-map-loop.test.sh 2>&1 | tail -1 | grep -q ', 0 failures$' && grep -q 'task-delivery-loop-ship' .claude/rt-kit/gate-map.sh && grep -c 'grep -cx task-delivery-loop-ship' tools/tests/gate-map-loop.test.sh` → >= 1
    6. Проверка спек не называет занятых номеров
       Check: `node tools/check-specs.mjs` → exit 0
