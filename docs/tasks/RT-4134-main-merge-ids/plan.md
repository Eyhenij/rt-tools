# План

**Task:** RT-4134 · **Branch:** RT-4134-main-merge-ids
**Путь:** полный · 50 строк · правится паттерн правил `task-delivery-loop-ship`
**Behaviour:** unchanged — меняются номера сценариев в спеках и заголовках тестов и текст шага 13 паттерна: «останови прогон и исправь конфликты в пр»
**Причина:** слияние главной в ветку эпика свело одинаковые номера сценариев двух эпиков и оставило правки эпика к разделу PR в паттерне, который главная разделила — `.claude/rt-kit/assignments.md`, слово владельца «останови прогон и исправь конфликты в пр»

## Точки

- **A:** `node tools/check-specs.mjs` называет четыре занятых номера SC-AK-2543, SC-AK-2544, SC-AK-2545, SC-AK-2547 и выходит с кодом 1; шаг 13 паттерна `task-delivery-loop-ship` не называет метки из карточки.
- **Эта задача доводит до:** сценарии эпика стоят на SC-AK-2551…SC-AK-2554, проверка спек выходит с кодом 0, шаг 13 несёт правки эпика, PR эпика #4133 открыт снова без конфликта.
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
| План эпика (правится) | `docs/plans/post-049-fixes.md` |

## Решение

Решения нет: меняются номера сценариев и текст паттерна, кода и символов не прибавляется.

## Этапы

### 1. Номера и паттерн

- **Steps:**
    1. Прежние номера эпика ушли из его спек и наборов
       Check: `bash -c '! grep -qE "SC-AK-254[3457]" docs/specs/agent-kit/push-ahead-copy/scenarios.md docs/specs/agent-kit/push-ahead-copy/implementation.md docs/specs/agent-kit/turn-guards/plan-read/plan-drift/scenarios.md docs/specs/agent-kit/turn-guards/plan-read/plan-drift/implementation.md projects/agent-kit/tests/push-ahead-edit-guard.test.sh projects/agent-kit/tests/cause-steps.test.sh'` → exit 0
    2. Наборы эпика зелёные на новых номерах
       Check: `set -o pipefail; bash projects/agent-kit/tests/push-ahead-edit-guard.test.sh 2>&1 | tail -1 | grep -q ' 0 провалов$' && bash projects/agent-kit/tests/cause-steps.test.sh 2>&1 | tail -1 | grep -q ' 0 провалов$' && grep -c 'SC-AK-2554' projects/agent-kit/tests/cause-steps.test.sh` → >= 1
    3. План эпика называет номера RT-4127 поштучно и задачу RT-4134
       Check: `bash -c 'grep -q "SC-AK-2554" docs/plans/post-049-fixes.md && grep -q "RT-4134" docs/plans/post-049-fixes.md && ! grep -q "SC-AK-2547" docs/plans/post-049-fixes.md'` → exit 0
    4. Шаг 13 паттерна закрытия несёт правки эпика
       Check: `bash -c 'grep -q "the labels are read from the card inside the call" .claude/skills/task-delivery-loop-ship/SKILL.md && grep -q "reply word for word" .claude/skills/task-delivery-loop-ship/SKILL.md'` → exit 0
    5. Проверка спек не называет занятых номеров
       Check: `node tools/check-specs.mjs` → exit 0
