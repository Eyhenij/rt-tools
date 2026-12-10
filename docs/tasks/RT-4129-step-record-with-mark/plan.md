# План

**Task:** RT-4129 · **Branch:** RT-4129-step-record-with-mark
**Путь:** полный · движок процесса в пакете правил
**Spec:** `docs/specs/agent-kit/turn-guards/flow-script/step-mark/spec.md`
**Behaviour:** changes
**Причина:** перемер шага на разобранной папке берёт весь прогресс до коммита отметки, хотя от той минуты проверке нужны только отметки шагов — `docs/specs/agent-kit/turn-guards/flow-script/step-mark/spec.md`, #4129

## Точки

- **A:** шаг, чья проверка читает строку прогресса из коммита своей отметки, краснеет перед PR. RT-4115 из-за этого дважды возвращала папку и подменяла проверки.
- **Эта задача доводит до:** такой шаг совпадает после разбора папки, и строка, переписанная позже, читается в последнем виде.
- **Признак:** `bash projects/agent-kit/tests/task-flow-script-recheck.test.sh` → `0 провалов` со случаями SC-AK-2560 и SC-AK-2561.

## След задачи

| Что | Где |
| --- | --- |
| Движок шага, источник (правится) | `projects/agent-kit/assets/checks/flow-step.mjs` |
| Движок шага, раскладка (правится) | `tools/flow-step.mjs` |
| Набор перемера (правится) | `projects/agent-kit/tests/task-flow-script-recheck.test.sh` |
| Набор шагов (правится) | `projects/agent-kit/tests/task-flow-script-steps.test.sh` |
| Спека отметки шага (правится) | `docs/specs/agent-kit/turn-guards/flow-script/step-mark/spec.md`, `docs/specs/agent-kit/turn-guards/flow-script/step-mark/scenarios.md`, `docs/specs/agent-kit/turn-guards/flow-script/step-mark/implementation.md` |
| Паттерн сдачи: код 102 (правится) | `.claude/skills/task-delivery-loop-ship/SKILL.md` |
| Спека чтения плана: привязка и SC-AK-2410 (правится) | `docs/specs/agent-kit/turn-guards/plan-read/implementation.md`, `docs/specs/agent-kit/turn-guards/plan-read/scenarios.md` |
| План эпика (правится) | `docs/plans/step-engine.md` |

## Решение

Решения нет: меняется тело `progressOfStep` — она возвращает последний прогресс, где отметки шагов взяты из версии до первого коммита отметки шага, а шаг, которого там нет, не начат. `withReplacements` убирается: строки замены в последнем прогрессе уже стоят. Новой функции, файла и экспорта нет. Версия коммита отметки со снятой отметкой отклонена: шаг 2.6 RT-4115 сверял записанное число с живым замером, строку переписали после ревью вместе с кодом, и на версии отметки он остался бы красным.

Цена: проверка, которая точно считает строки прогресса, покраснеет, если поздний шаг добавит такую строку. На папке, стоящей на диске, она и сейчас ведёт себя так же. Из 63 проверок прогресса в планах с 10.11 ни одна не читает отметки или состояние.

Случаи наборов: SC-AK-2560 — строка записана коммитом отметки, шаг совпадает на `step --done --pr` и на `step N.M`, а шаг без строки в версии до отметки читается неначатым. SC-AK-2561 — строку переписал поздний коммит, проверка читает последнюю; убранную поздним коммитом не возвращает.

## Этапы

### 1. Перемер читает последний прогресс с прежними отметками

- **Steps:**
    1. `progressOfStep` берёт из версии до отметки только отметки шагов, `withReplacements` убрана; набор перемера несёт SC-AK-2560 и SC-AK-2561
       Check: `set -o pipefail; bash projects/agent-kit/tests/task-flow-script-recheck.test.sh >/dev/null 2>&1 && grep -oE 'SC-AK-256[01]' projects/agent-kit/tests/task-flow-script-recheck.test.sh | sort -u | wc -l | tr -d ' '` → = 2
    2. Набор шагов держит SC-AK-1794 и SC-AK-2410 без `withReplacements`
       Check: `set -o pipefail; ! grep -q withReplacements projects/agent-kit/tests/task-flow-script-steps.test.sh && bash projects/agent-kit/tests/task-flow-script-steps.test.sh 2>/dev/null | tail -1 | grep -oE '[0-9]+ провалов'` → `0 провалов`
    3. Спека называет новое правило перемера, несёт сценарии SC-AK-2560 и SC-AK-2561, её привязки не называют `withReplacements`
       Check: `set -o pipefail; node tools/check-specs.mjs >/dev/null 2>&1 && ! grep -rq withReplacements docs/specs && grep -cE '^### SC-AK-256[01] ' docs/specs/agent-kit/turn-guards/flow-script/step-mark/scenarios.md` → = 2
    4. Раскладка дерева совпадает с пакетом
       Check: `pnpm -s run agent-kit:check >/dev/null 2>&1 && ! grep -q withReplacements tools/flow-step.mjs` → exit 0
    5. План эпика называет RT-4128 влитой, а RT-4129 в работе
       Check: `grep -cE 'RT-4128 .*влито|RT-4129 .*в работе' docs/plans/step-engine.md` → = 2
    6. Паттерн сдачи называет код 102 набора: правка RT-4128 потерялась при слиянии, главная ветка перенесла её место в другой файл
       Check: `grep -cE '102 waits for|red\|waiting' .claude/skills/task-delivery-loop-ship/SKILL.md` → = 2
- **Readiness sign:** шаг, чья проверка читает строку из коммита своей отметки, совпадает на `step --done --pr` после разбора папки.
- **Verified by:** `bash projects/agent-kit/tests/task-flow-script-recheck.test.sh` — в последней строке `0 провалов`

## Чего эта работа не делает

- Не меняет, какая версия считается первой отметкой, когда шаг переделан.
- Не меняет перемер, пока папка стоит на диске.
