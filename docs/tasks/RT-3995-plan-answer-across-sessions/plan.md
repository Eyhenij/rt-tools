# План

**Task:** RT-3995 · **Branch:** RT-3995-plan-answer-across-sessions
**Описание фичи:** не нужно — правило одно и целиком записано в карточке #3995 вместе со сценарием; план вливает его строкой и сценариями прямо в спек `docs/specs/agent-kit/turn-guards/plan-read/`
**Behaviour:** changes
**Причина:** окно и `plan-red` ищут ответ владельца только в записи своей сессии, и ответ, данный в прошлой сессии о том же тексте плана, для них не существует — карточка #3995.

## Points

- **A:** владелец ответил «Одобряю план <ключ>» в окне точной формы, сессия кончилась до `plan-red`. Следующая
  сессия ответа не видит: `flow-plan.mjs:planAskInput` (поле `approved`) и `:runPlanRed` ищут его только в
  записи текущего вызова. Окно в ней сначала требует, чтобы роли прочли план заново и файл плана снова отдан
  владельцу (`plan-commands.mjs:planAsk` проверяет `prove` и `handed` раньше `approved`), потом открывается
  второй раз о том же тексте.
- **This task reaches:** когда запись готовности этого текста есть, ответ окна точной формы о текущем отпечатке
  находится в любой записи сессии этого дерева. Окно о таком тексте отказано сразу и называет `plan-red` —
  без нового чтения ролями и без новой отдачи файла. `plan-red` пишет отметку по найденному ответу, чтения
  ролей берёт из записи ответа и своей вместе, и место отметки называет её. Владелец одобряет один текст плана
  один раз, сколько бы сессий ни прошло между ответом и `plan-red`.
- **Sign:** набор пакета держит случаи SC-AK-2422 и SC-AK-2423:
  `bash projects/agent-kit/tests/plan-window-last.test.sh` — «0 провалов». Видит исполнитель.
- **Milestone G of the epic:** закрывает B2 эпика RT-4005; к G — не больше одного окна одобрения на задачу —
  добавляет то, что смена сессии между ответом и `plan-red` второго окна не даёт.
- **Metric:** база по записям сессий на 07.12: повторных окон о том же отпечатке после смены сессии — 0 из 9
  задач с окнами (замер `product-strategist`); задача закрывает редкий случай, сдвига G по данным не ждём.
  Меряется набором: окон о тексте с ответом в записи другой сессии открывается 1 → 0 (SC-AK-2422), отметок
  `plan-red` по такому ответу 0 → 1 (SC-AK-2423).

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | `projects/agent-kit/assets/task-flow/source/records.mjs:openAt` — отдаёт `holding(quote)`: записи сессий копий дерева, где есть строка, отсев `grep -lF`; `said` идёт через него, вторая копия отсева не появляется; и `read(path)`: записи по кускам, как `parse`, — запись больше строки рантайма не читается целиком. `projects/agent-kit/assets/checks/flow-plan.mjs:answerAcross` — новая функция, одна обязанность: найти запись, в которой `approvingEntry` и `exactAnswer` оба держат текущий отпечаток, — сначала своя запись, затем записи `holding('Одобряю план <ключ>')` без своей; отдаёт `{ record, uuid }` или null. Оба условия судят одну и ту же запись: ответ, данный раньше вызова роли пути, не засчитан ни в какой записи. `flow-plan.mjs:planAskInput` — поле `approved` спрашивает `answerAcross`. `flow-plan.mjs:runPlanRed` — при записи готовности этого текста ищет ответ через `answerAcross` до суда ролей; найденный в другой записи — чтения ролей `planProofFault` засчитывает по чтениям обеих записей вместе — записи ответа и своей; для каждой роли годится любая из двух: правка `grill.md` после ответа, перечитанная ролями в новой сессии, тупика не даёт; отметка называет запись ответа в `place.record`. Без ответа в другой записи своя запись обязательна, и отказ без неё называет `RT_FLOW_TRANSCRIPT`, как прежде. `projects/agent-kit/assets/checks/plan-commands.mjs:planAsk` — проверка `approved` при записи готовности этого текста стоит сразу после проверки отметки, раньше `prove` и `handed`; прежняя строка в конце уходит |
| Dependencies | `flow-plan.mjs` уже импортирует `openRecords` из `flow-step.mjs`; `plan-commands.mjs` получает `approved` через свой контекст, как сейчас; новых импортов нет |
| Coupling | `projects/agent-kit/assets/checks/flow-plan.mjs` outgoing 10 → 10; `projects/agent-kit/assets/task-flow/source/records.mjs` outgoing 3 → 3; `projects/agent-kit/assets/checks/plan-commands.mjs` outgoing 6 → 6; циклов нет; импортов мимо входа нет |
| Patterns | паттерна нет: одна функция поиска по списку записей, которую зовут окно и `plan-red`; отсев и разбор записей по кускам уже есть в `records.mjs:openAt` и выходят из него методами, а не копией |
| Terms | «запись сессии», «запись готовности», «окно точной формы», «отметка», «отпечаток» — как в `docs/specs/agent-kit/turn-guards/plan-read/spec.md`. Новых слов нет |
| Input | своя запись без чтений ролей и без отдачи файла, ответ о том же отпечатке в записи другой сессии после вызова роли, запись готовности этого текста есть — окно отказано и называет `plan-red`; ответ о другом отпечатке в записи другой сессии — окно не отказано этим; ответ в записи другой сессии раньше вызова роли пути — не засчитан (SC-AK-2422, `projects/agent-kit/tests/plan-window-last.test.sh`); `plan-red` со своей записью без ролей и ответа и с ответом в записи другой сессии — отметка написана, `place.record` — та запись, проверки не запускаются заново; ответ в записи другой сессии, `grill.md` правлен после него, роли перечитали его в своей записи — отметка написана; `plan-red` без своей записи, ответ и чтения ролей в записи другой сессии — отметка написана; без ответа нигде — запись готовности есть, отметки нет, ход назван `plan-window`, как прежде (SC-AK-2423, `projects/agent-kit/tests/plan-window-last.test.sh`). Сессии новых случаев лежат в своём дереве и своём каталоге записей: случаи SC-AK-2401, 2402, 2404 их не видят. Номера: новые: SC-AK-2422, SC-AK-2423; свободны во всех ветках по `git grep` 07.12 |
| Bounds | что держит отметку, окно точной формы, порядок «роли → `plan-red` → окно» и слова отказов не меняются; чтения ролей берутся из записи ответа и своей вместе — при ответе в своей записи как прежде; записи субагентов ответом не считаются (`records()` даёт только записи верхнего уровня); копия дерева, удалённая до новой сессии, своих записей не отдаёт — ответ из неё не найдётся, и окно спрашивается снова. План эпика не меняется: его окно открывается раз на эпик, ответ и `plan-red` идут в одной сессии — перенос поиска туда — карточка RT-4026 эпика RT-4005, строка в составе плана эпика |
| Priority | надёжность важнее скорости: ответ о другом отпечатке или до вызова роли не засчитан никогда; чужие записи читаются только при записи готовности этого текста и только найденные отсевом — замер до правки: 38–68 записей, 1,2–1,5 ГБ, отсев 3–4 с |
| Budget | `projects/agent-kit/assets/checks/flow-plan.mjs` до 490; `projects/agent-kit/assets/task-flow/source/records.mjs` до 165; `projects/agent-kit/assets/checks/plan-commands.mjs` до 272; `projects/agent-kit/tests/plan-window-last.test.sh` до 320; вызов окна при записи готовности без ответа в своей записи — плюс до 5 с на этом дереве, замер живой проверки; новых файлов кода: 0; новых зависимостей: 0 |

## Task footprint

| What | Where |
| --- | --- |
| Specs (новый) | `docs/specs/agent-kit/turn-guards/plan-read/answer/spec.md` |
| Specs (новый) | `docs/specs/agent-kit/turn-guards/plan-read/answer/scenarios.md` |
| Specs (новый) | `docs/specs/agent-kit/turn-guards/plan-read/answer/implementation.md` |
| Specs (правится) | `docs/specs/agent-kit/turn-guards/plan-read/spec.md` |
| Plans (правится) | `docs/plans/plan-approval-finish.md` |
| Code (правится) | `projects/agent-kit/assets/task-flow/source/records.mjs` |
| Code (правится) | `projects/agent-kit/assets/checks/flow-plan.mjs` |
| Code (правится) | `projects/agent-kit/assets/checks/plan-commands.mjs` |
| Tests (правится) | `projects/agent-kit/tests/plan-window-last.test.sh` |
| Laid copies (правится) | `tools/task-flow/source/records.mjs` |
| Laid copies (правится) | `tools/flow-plan.mjs` |
| Laid copies (правится) | `tools/plan-commands.mjs` |

Копии в `tools/` пишет `pnpm run agent-kit:sync`. Строка B2 плана эпика меняет признак на признак этой задачи.

## What counts as done

- Случаи SC-AK-2422 и SC-AK-2423 зелёные, остальные случаи `plan-window-last` — тоже; наборы `plan-proof`,
  `plan-revised`, `flow-approval`, `approval-holds`, `task-flow-script-steps` — 0 провалов.
- `pnpm run agent-kit:check` проходит, `node tools/check-specs.mjs` — код 0.
- Правило и сценарии записаны в подспек `turn-guards/plan-read/answer/`, `plan-read/spec.md` на него ссылается.
- Живая проверка: время `plan-ask-call` до и после правки на этом дереве записано в ходе работы.

## Stages

### 1. Ответ окна ищется во всех записях сессий дерева

- **Steps:**
    1. Окно отказано, когда ответ о том же тексте лежит в записи другой сессии
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/plan-window-last.test.sh 2>&1 | grep -cE 'ok +SC-AK-2422 '` → >= 3
    2. plan-red пишет отметку по ответу из записи другой сессии
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/plan-window-last.test.sh 2>&1 | grep -cE 'ok +SC-AK-2423 '` → >= 4
- **Readiness sign:** случаи SC-AK-2422 и SC-AK-2423 зелёные.
- **Verified by:** `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/plan-window-last.test.sh 2>&1 | grep -cE 'ok +SC-AK-242[23] '` — число не меньше 7.

### 2. Спек, план эпика и копии

- **Steps:**
    1. Правило и сценарии записаны в подспек plan-read/answer
       Check: `grep -cE '^### SC-AK-242[23] ' docs/specs/agent-kit/turn-guards/plan-read/answer/scenarios.md` → >= 2
    2. Спек plan-read и план эпика называют новый поиск
       Check: `grep -q 'plan-read/answer' docs/specs/agent-kit/turn-guards/plan-read/spec.md && grep -q 'RT-4026' docs/plans/plan-approval-finish.md && grep -c 'SC-AK-2422' docs/plans/plan-approval-finish.md` → >= 1
    3. Копии движка несут поиск по записям
       Check: `grep -c 'answerAcross' tools/flow-plan.mjs` → >= 3
- **Readiness sign:** подспек на месте, `pnpm run agent-kit:check` проходит.
- **Verified by:** `grep -c 'answerAcross' tools/flow-plan.mjs` — число не меньше 3.
