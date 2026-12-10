# План

**Task:** RT-4141 · **Branch:** RT-4141-main-merge-drift
**Путь:** полный · 15 строк · движок процесса в пакете правил
**Spec:** `docs/specs/agent-kit/turn-guards/plan-read/plan-drift/spec.md`
**Behaviour:** changes
**Причина:** две ветки независимо переделали отказ `diffProofFault`, и слияние главной в эпик оставило только одну переделку — слово владельца «я влил изменения в main, подтяни локально и в ветку эпика и в рабочие ветки»

## Точки

- **A:** главная ветка с выпуском 0.50.0 влита в эпик только локально: набор сценариев `cause-steps` на этом слиянии даёт 9 провалов, и отправить эпик нельзя.
- **Эта задача доводит до:** ветка эпика на сервере содержит главную. Набор перед отправкой ждёт ответа роли, как решил эпик, и называет, чего именно ждёт, как решила главная.
- **Признак:** `bash projects/agent-kit/tests/cause-steps.test.sh` → `0 провалов`; сегодня 9.
- **Веха G эпика:** число отказов не двигает; без слияния эпик не попадёт в главную.
- **Метрика:** нет: ремонт слияния главной.

## След задачи

| Что | Где |
| --- | --- |
| Сверка ветки с планом, источник (правится) | `projects/agent-kit/assets/checks/plan-drift.mjs` |
| Сверка ветки с планом, раскладка (правится) | `tools/plan-drift.mjs` |
| Набор ожидания роли (правится) | `projects/agent-kit/tests/plan-drift-pending.test.sh` |
| Спека сверки (правится) | `docs/specs/agent-kit/turn-guards/plan-read/plan-drift/scenarios.md`, `docs/specs/agent-kit/turn-guards/plan-read/plan-drift/spec.md` |
| План эпика (правится) | `docs/plans/step-engine.md` |

## Решение

Решения нет: в `diffProofFault` возвращаются пять текстов главной, каждый объектом `{ text, pending: true }`, как ждёт `taskFault`; новой функции, файла и экспорта нет. Все пять значат одно — законченного ответа роли об этом диффе нет, поэтому набор на них ждёт с кодом 102. Найденная правка мимо плана и причина, не названная снятой, остаются отказом с кодом 1. Набор ожидания получает два случая SC-AK-2566: чтение ещё идёт и ответ о прежнем диффе.

## Этапы

### 1. Отказ несёт тексты главной и ожидание эпика

- **Steps:**
    1. `diffProofFault` называет пять случаев главной, сценарии причины зелёные
       Check: `set -o pipefail; bash projects/agent-kit/tests/cause-steps.test.sh 2>/dev/null | tail -1` → `причина на каждом шаге: 36 ok, 0 провалов`
    2. Набор ожидания держит код 8 на идущем чтении и на ответе о прежнем диффе
       Check: `set -o pipefail; bash projects/agent-kit/tests/plan-drift-pending.test.sh 2>/dev/null | tail -1` → `план и ветка: ответ роли ещё не пришёл: 6 ok, 0 провалов`
    3. Сценарий SC-AK-2566 называет идущее чтение и незасчитанный ответ
       Check: `set -o pipefail; awk '/^### SC-AK-2566 /{on=1;next} /^### /{on=0} on' docs/specs/agent-kit/turn-guards/plan-read/plan-drift/scenarios.md | grep -c 'a reading still going or an answer that does not count'` → = 1
    4. Раскладка дерева совпадает с пакетом
       Check: `pnpm -s run agent-kit:check >/dev/null 2>&1 && grep -c 'pending: true' tools/plan-drift.mjs` → = 5
    5. План эпика называет RT-4129 влитой, а RT-4141 в работе
       Check: `grep -cE 'RT-4129 .*влито|RT-4141 .*в работе' docs/plans/step-engine.md` → = 2
- **Readiness sign:** сценарии обеих веток о сверке зелёные, слияние главной проходит набор перед отправкой.
- **Verified by:** `bash projects/agent-kit/tests/cause-steps.test.sh` — в последней строке `0 провалов`

## Чего эта работа не делает

- Не чинит замер процесса из подпапки и потерю правок при слиянии: находки разбора RT-4129 ждут слова владельца.
