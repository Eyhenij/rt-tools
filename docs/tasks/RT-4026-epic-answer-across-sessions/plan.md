# План

**Task:** RT-4026 · **Branch:** RT-4026-epic-answer-across-sessions
**Описание фичи:** не нужно — правило одно, записано в карточке #4026 и в подспеке `docs/specs/agent-kit/turn-guards/plan-read/answer/`; план переносит план эпика из его «What is out of scope» в правила
**Behaviour:** changes
**Причина:** `epicRed` и окно плана эпика ищут ответ владельца только в записи своей сессии, и ответ о том же тексте плана эпика, данный в прошлой сессии, для них не существует — карточка #4026.

## Points

- **A:** владелец ответил «Одобряю план <ключ эпика>» в окне точной формы на ветке эпика, сессия кончилась до
  `plan-red`. Следующая сессия ответа не видит: `flow-plan.mjs:epicRed` ищет его только в записи
  `RT_FLOW_TRANSCRIPT`, а окно плана эпика (`plan-commands.mjs:planAsk`) не проверяет ответ вовсе и открывается
  о том же тексте снова.
- **This task reaches:** окно плана эпика о тексте, на который владелец уже ответил в любой записи сессии
  дерева, отказано и называет `plan-red`; `plan-red` на ветке эпика пишет отметку по найденному ответу, чтения
  ролей берёт из записи ответа и своей вместе, место отметки называет запись ответа. План эпика одобряется один
  раз, как план задачи после RT-3995.
- **Sign:** набор пакета держит случаи SC-AK-2424 и SC-AK-2425:
  `bash projects/agent-kit/tests/plan-proof.test.sh` — «0 провалов». Видит исполнитель.
- **Milestone G of the epic:** к G — не больше одного окна одобрения на задачу — добавляет план эпика: смена
  сессии между ответом и `plan-red` второго окна плана эпика не даёт.
- **Metric:** окон плана эпика о тексте с ответом в записи другой сессии открывается 1 → 0 (SC-AK-2425),
  отметок плана эпика по такому ответу 0 → 1 (SC-AK-2424).

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | `projects/agent-kit/assets/checks/flow-plan.mjs:answerAcross` — роли `null` значат «судится только точная форма окна»: так отметку плана эпика судит `epicRed` сейчас, вызовы ролей до ответа он не проверяет. `flow-plan.mjs:epicRed` — ответ берёт у `answerAcross` (своя запись, затем записи дерева со строкой ответа), чтения ролей судит по записи ответа и своей вместе, `place.record` — запись ответа; без своей записи и без найденного ответа отказ, как прежде. `flow-plan.mjs:planAskInput` — поле `approved(hash, text, epic)`: для плана эпика роли `null`. `projects/agent-kit/assets/checks/plan-commands.mjs:planAsk`, ветка эпика, — после строки причины, до чтений ролей, спрашивает `ctx.approved?.(…)` с планом эпика (обвязки набора `approved` не дают); отказ называет `plan-red`. `answerAcross` при ролях `null` идёт своей веткой, мимо `approvingEntry`: `null` там падает, а `[]` при пустом `since` засчитал бы любой ответ |
| Dependencies | новых импортов нет: `epicRed` и `answerAcross` в одном модуле, `planAsk` получает `approved` через свой контекст, как сейчас |
| Coupling | `projects/agent-kit/assets/checks/flow-plan.mjs` outgoing 10 → 10; `projects/agent-kit/assets/checks/plan-commands.mjs` outgoing 6 → 6; циклов нет; импортов мимо входа нет |
| Patterns | паттерна нет: тот же поиск, что у плана задачи, — одна функция, третий вызов |
| Terms | «запись сессии», «окно точной формы», «отметка», «отпечаток» — как в `docs/specs/agent-kit/turn-guards/plan-read/spec.md`. Новых слов нет |
| Input | ветка эпика, своё дерево и свой каталог записей набора (ответ SC-AK-2172 в него не попадает). SC-AK-2424, `projects/agent-kit/tests/plan-proof.test.sh`: своя запись без ответа, ответ об отпечатке плана эпика и чтения ролей в записи другой сессии — `plan-red` пишет отметку, `place.record` — та запись; чтения ролей в своей записи, ответ в чужой — отметка; ответ в чужой записи, чтений нет ни в одной — отметки нет; своей записи нет (`RT_FLOW_TRANSCRIPT` пуст), ответ и чтения в чужой — отметка; ответа нет нигде — отметки нет, ход назван `plan-window`. SC-AK-2425, `projects/agent-kit/tests/plan-proof.test.sh`, вызов через сам хук окна с `RT_FLOW_RECORDS_HOME`: окно плана эпика из записи без ответа при ответе о том же отпечатке в записи другой сессии — отказано, называет `plan-red`; ответ о другом отпечатке — окно этим не отказано. Номера: новые: SC-AK-2424, SC-AK-2425; свободны во всех ветках по `git grep` 07.12 |
| Bounds | окно плана задачи и `plan-red` задачи не меняются; отметку плана эпика держат те же поля; окно плана эпика по-прежнему ждёт причину, чтения ролями, разборы и отдачу файла, когда ответа нет; записи субагентов ответом не считаются. Меняется и окно в той же сессии: после ответа оно отказано, как у плана задачи. Порядок «вызов ролей до ответа» у плана эпика не судится, как и сейчас: судятся точная форма окна и чтения отпечатка — подспек пишет это правилом. Строка RT-4028 и точка B5 меняют отпечаток плана эпика: после слияния план эпика одобряется новым окном, отчёт задачи это называет |
| Priority | надёжность важнее скорости: ответ о другом отпечатке не засчитан; записи готовности у плана эпика нет, поэтому отсев идёт при каждом окне о плане эпика — оно одно на эпик, цена одного отсева 3–4 с процессора |
| Budget | `projects/agent-kit/assets/checks/flow-plan.mjs` до 495; `projects/agent-kit/assets/checks/plan-commands.mjs` до 274; `projects/agent-kit/tests/plan-proof.test.sh` до 490; новых файлов кода: 0; новых зависимостей: 0 |

## Task footprint

| What | Where |
| --- | --- |
| Specs (правится) | `docs/specs/agent-kit/turn-guards/plan-read/answer/spec.md` |
| Specs (правится) | `docs/specs/agent-kit/turn-guards/plan-read/answer/scenarios.md` |
| Specs (правится) | `docs/specs/agent-kit/turn-guards/plan-read/answer/implementation.md` |
| Plans (правится) | `docs/plans/plan-approval-finish.md` |
| Code (правится) | `projects/agent-kit/assets/checks/flow-plan.mjs` |
| Code (правится) | `projects/agent-kit/assets/checks/plan-commands.mjs` |
| Tests (правится) | `projects/agent-kit/tests/plan-proof.test.sh` |
| Laid copies (правится) | `tools/flow-plan.mjs` |
| Laid copies (правится) | `tools/plan-commands.mjs` |

Копии в `tools/` пишет `pnpm run agent-kit:sync`. План эпика получает порядок по слову владельца 07.12.2026
(RT-4026 до RT-3962), точку B5 (RT-4026) с признаком SC-AK-2424/2425 и строку RT-4028.

## What counts as done

- Случаи SC-AK-2424 и SC-AK-2425 зелёные, остальные случаи `plan-proof` — тоже; наборы `plan-window-last`,
  `plan-proof-run`, `flow-approval`, `approval-holds` — 0 провалов.
- `pnpm run agent-kit:check` проходит, `node tools/check-specs.mjs` — код 0.
- Подспек `plan-read/answer` держит план эпика в правилах.

## Stages

### 1. Ответ окна плана эпика ищется во всех записях сессий дерева

- **Steps:**
    1. plan-red ветки эпика пишет отметку по ответу из записи другой сессии
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/plan-proof.test.sh 2>&1 | grep -cE 'ok +SC-AK-2424 '` → >= 2
    2. Окно плана эпика о тексте с ответом в записи другой сессии отказано
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/plan-proof.test.sh 2>&1 | grep -cE 'ok +SC-AK-2425 '` → >= 2
- **Readiness sign:** случаи SC-AK-2424 и SC-AK-2425 зелёные.
- **Verified by:** `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/plan-proof.test.sh 2>&1 | grep -cE 'ok +SC-AK-242[45] '` — число не меньше 4.

### 2. Спек, план эпика и копии

- **Steps:**
    1. Подспек plan-read/answer держит план эпика в правилах
       Check: `grep -cE '^### SC-AK-242[45] ' docs/specs/agent-kit/turn-guards/plan-read/answer/scenarios.md` → >= 2
    2. План эпика называет точку RT-4026 и задачу правил
       Check: `grep -cE 'B5 \(RT-4026\)|RT-4028' docs/plans/plan-approval-finish.md` → >= 2
    3. Копии движка несут поиск для плана эпика
       Check: `set -o pipefail; cat tools/flow-plan.mjs tools/plan-commands.mjs | grep -cE 'answerAcross\(\{|ctx\.approved\?\.\('` → >= 4
- **Readiness sign:** подспек на месте, `pnpm run agent-kit:check` проходит.
- **Verified by:** `set -o pipefail; cat tools/flow-plan.mjs tools/plan-commands.mjs | grep -cE 'answerAcross\(\{|ctx\.approved\?\.\('` — число не меньше 4.
