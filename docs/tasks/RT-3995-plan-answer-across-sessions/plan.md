# План

**Task:** RT-3995 · **Branch:** RT-3995-plan-answer-across-sessions
**Описание фичи:** не нужно — правило одно и целиком записано в карточке #3995 вместе со сценарием; план вливает его строкой и сценариями прямо в спек `docs/specs/agent-kit/turn-guards/plan-read/`
**Behaviour:** changes
**Причина:** окно и `plan-red` ищут ответ владельца только в записи своей сессии, и ответ, данный в прошлой сессии о том же тексте плана, для них не существует — карточка #3995.

## Points

- **A:** владелец ответил «Одобряю план <ключ>» в окне точной формы, сессия кончилась до `plan-red`. Следующая
  сессия открывает окно о том же тексте снова: `flow-plan.mjs:planAskInput` (поле `approved`) и `:runPlanRed`
  ищут ответ только в записи текущего вызова.
- **This task reaches:** ответ окна точной формы о текущем отпечатке плана находится в любой записи сессии этого
  дерева. Окно о тексте, на который владелец уже ответил, отказано и называет `plan-red`; `plan-red` пишет
  отметку, и её место называет запись, где лежит ответ. Владелец одобряет один текст плана один раз, сколько
  бы сессий ни прошло между ответом и `plan-red`.
- **Sign:** набор пакета держит случаи SC-AK-2422 и SC-AK-2423:
  `bash projects/agent-kit/tests/plan-window-last.test.sh` — «0 провалов». Видит исполнитель.
- **Milestone G of the epic:** двигает G эпика RT-4005 — не больше одного окна одобрения на задачу: второе окно о
  том же тексте после смены сессии больше не открывается.
- **Metric:** окон о тексте, на который уже есть ответ в записи другой сессии: открывается 1 → 0 (случай
  SC-AK-2422); отметок `plan-red` по такому ответу: 0 → 1 (случай SC-AK-2423).

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | `projects/agent-kit/assets/checks/flow-plan.mjs:answerAcross` — новая функция, одна обязанность: найти выбранный ответ окна точной формы о данном отпечатке сначала в записи своей сессии, затем в остальных записях сессий копий дерева; отдаёт `{ record, uuid }` или null. Файлы, где нет строки «Одобряю план <ключ>», отсеивает `grep -lF`, как `records.mjs:openAt` делает в `said`. `flow-plan.mjs:planAskInput` — поле `approved` спрашивает `answerAcross`. `flow-plan.mjs:runPlanRed` — ответ берёт у `answerAcross`, и `place.record` отметки называет запись найденного ответа |
| Dependencies | `flow-plan.mjs` уже импортирует `openRecords` из `flow-step.mjs` и `readRecord` держит сам; новых импортов нет. Каталоги записей даёт `task-flow/source/records.mjs:openAt(root).records()` |
| Coupling | `projects/agent-kit/assets/checks/flow-plan.mjs` outgoing 10 → 10; циклов нет; импортов мимо входа нет |
| Patterns | паттерна нет: одна функция поиска по списку файлов, которую зовут два места; список файлов и разбор записи уже есть в `records.mjs:openAt` и `flow-plan.mjs:readRecord` |
| Terms | «запись сессии», «окно точной формы», «отметка», «отпечаток» — как в `docs/specs/agent-kit/turn-guards/plan-read/spec.md`. Новых слов нет |
| Input | ответ о том же отпечатке в записи другой сессии того же дерева — окно отказано и называет `plan-red`; ответ о другом отпечатке в записи другой сессии — окно открывается; ответ только в записи субагента — окно открывается (SC-AK-2422, `projects/agent-kit/tests/plan-window-last.test.sh`); `plan-red` с записью своей сессии без ответа и ответом в записи другой сессии — отметка написана, её `place.record` — запись с ответом; без ответа нигде — запись готовности без отметки, как прежде (SC-AK-2423, `projects/agent-kit/tests/plan-window-last.test.sh`). Номера: новые: SC-AK-2422, SC-AK-2423; свободны во всех ветках по `git grep` 07.12 |
| Bounds | что держит отметку, окно точной формы, порядок «роли → `plan-red` → окно» и слова отказов не меняются; роли пути и их чтения по-прежнему читаются из записи своей сессии; план эпика и его окно не меняются; записи субагентов ответом не считаются |
| Priority | надёжность важнее скорости: ответ о другом отпечатке не засчитан никогда; чтение чужих записей идёт только после отсева `grep -lF` |
| Budget | `projects/agent-kit/assets/checks/flow-plan.mjs` до 490; `projects/agent-kit/tests/plan-window-last.test.sh` до 300; новых файлов кода: 0; новых зависимостей: 0 |

## Task footprint

| What | Where |
| --- | --- |
| Specs (новый) | `docs/specs/agent-kit/turn-guards/plan-read/answer/spec.md` |
| Specs (новый) | `docs/specs/agent-kit/turn-guards/plan-read/answer/scenarios.md` |
| Specs (новый) | `docs/specs/agent-kit/turn-guards/plan-read/answer/implementation.md` |
| Specs (правится) | `docs/specs/agent-kit/turn-guards/plan-read/spec.md` |
| Code (правится) | `projects/agent-kit/assets/checks/flow-plan.mjs` |
| Tests (правится) | `projects/agent-kit/tests/plan-window-last.test.sh` |
| Laid copies (правится) | `tools/flow-plan.mjs` |

Копию в `tools/` пишет `pnpm run agent-kit:sync`.

## What counts as done

- Случаи SC-AK-2422 и SC-AK-2423 зелёные, остальные случаи `plan-window-last` — тоже.
- `pnpm run agent-kit:check` проходит, `node tools/check-specs.mjs` — код 0.
- Правило и сценарии записаны в подспек `turn-guards/plan-read/answer/`, `plan-read/spec.md` на него ссылается.

## Stages

### 1. Ответ окна ищется во всех записях сессий дерева

- **Steps:**
    1. Окно отказано, когда ответ о том же тексте лежит в записи другой сессии
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/plan-window-last.test.sh 2>&1 | grep -cE 'ok +SC-AK-2422 '` → >= 3
    2. plan-red пишет отметку по ответу из записи другой сессии
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/plan-window-last.test.sh 2>&1 | grep -cE 'ok +SC-AK-2423 '` → >= 2
- **Readiness sign:** случаи SC-AK-2422 и SC-AK-2423 зелёные.
- **Verified by:** `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/plan-window-last.test.sh 2>&1 | grep -cE 'ok +SC-AK-242[23] '` — число не меньше 5.

### 2. Спек и копия

- **Steps:**
    1. Правило и сценарии записаны в подспек plan-read/answer
       Check: `grep -cE '^### SC-AK-242[23] ' docs/specs/agent-kit/turn-guards/plan-read/answer/scenarios.md` → 2
    2. Копия движка совпадает с пакетом и несёт поиск по записям
       Check: `grep -c 'answerAcross' tools/flow-plan.mjs` → >= 3
- **Readiness sign:** подспек на месте, `pnpm run agent-kit:check` проходит.
- **Verified by:** `grep -c 'answerAcross' tools/flow-plan.mjs` — число не меньше 3.
