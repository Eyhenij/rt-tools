# План

**Задача:** RT-3934 · **Ветка:** RT-3934-close-engine-defects
**Spec:** `docs/specs/agent-kit/turn-guards/plan-read/`
**Behaviour:** changes

## Точки

- **A:** после одобрения каждая строка пересмотра плана меняет отпечаток действующего плана, и метка перестаёт
  держаться. Это и замена проверки шага, и строка «превышение» или «отказ от», которую сама проверка закрытия
  называет законным ходом. `plan-red` пишет метку заново только по новому окну владельца и ищет ответ только в
  записи текущей сессии, и план снова идёт к нему. Диапазон «SC-AK-A…SC-AK-B» в строке Input читается по двум
  концам, и набор с номером из середины отказан на закрытии. Новый набор тестов бюджет считает новым файлом
  кода, а форма бюджета об этом молчит. Занятый номер сценария план записывает без отказа. RT-3915 упёрся в эти
  противоречия на закрытии.
- **This task reaches:** строка пересмотра, которую роли прочли с `ok`, держит одобрение и в другой сессии:
  `plan-red` переписывает метку на новый отпечаток с прежним местом ответа владельца. К владельцу идут строка со
  словом владельца, «отказ от» с номером шага или этапа, замена проверки шага из строки признака и замена на
  проверку, которая читает папку задачи. Строка «превышение», которая снимает расхождение при закрытии, держит
  одобрение, даже если называет набор и номер сценария, — если их нет в строке признака. Строка «превышение»
  или «отказ от» о наборе или номере из строки признака идёт к владельцу: признак точки меняет только он. Диапазон сценариев разворачивается целиком.
  Номер после «новые:», уже стоящий в сценариях, отказан при записи плана, и форма строки Input учит этому
  слову. Новый набор тестов не считается новым файлом кода, и форма бюджета говорит это.
- **Sign:** в `bash projects/agent-kit/tests/plan-revised.test.sh` SC-AK-2190 (пересмотр, прочитанный ролями,
  держит метку, ответ владельца в другой сессии) и SC-AK-2191 (строки владельца, изменённый разбор и дерево без
  ролей метку не держат); SC-AK-2187 в `bash projects/agent-kit/tests/flow-decision.test.sh`; SC-AK-2188 в
  `bash projects/agent-kit/tests/plan-claims.test.sh` (занятый новый номер отказан, ссылка проходит); SC-AK-2189
  в `bash projects/agent-kit/tests/flow-design.test.sh`; SC-AK-2192 в
  `bash projects/agent-kit/tests/flow-step-guard.test.sh` — все наборы с 0 провалов.
- **Milestone G of the epic:** выпуск пакета с законом и механизмами эпика RT-3913, поднятый в деревьях; эта
  задача — точка B2.
- **Metric:** окна одобрения плана на задачу — мера B1–B2 эпика: цель 1. Источник — выбранные ответы
  «Одобряю план <ключ>» в записях сессий за 7 дней после выпуска, строка 9 плана эпика. Мера карточки рядом:
  задачи, которые на закрытии упёрлись в противоречие «снять расхождение — потерять одобрение», вниз, цель 0,
  база 1 (RT-3915, 04.12).

## Решение

| Part | What is chosen |
| --- | --- |
| Modules | `projects/agent-kit/assets/checks/plan-revised.mjs:ownerRevisions` — строки пересмотра, которые идут к владельцу: со словом владельца, «отказ от» или «waived» с номером шага или этапа, «превышение», «отказ от» или «waived» о наборе или номере сценария из строки признака, замена проверки шага из строки признака, замена на команду, которая называет папку задачи; строку замены и строку признака узнаёт по началу строки, разбор команды замены остаётся у `replacedCheck`; `projects/agent-kit/assets/checks/plan-revised.mjs:signSteps` — номера шагов, чья команда входит в команду строки признака или содержит её; `projects/agent-kit/assets/checks/flow-plan.mjs:runPlanRed` — переписывает метку того же коммита плана по месту прежнего ответа, без поиска ответа в текущей записи; `projects/agent-kit/assets/checks/flow-guard.mjs:judgeProgress` — окно только на замену проверки из строки признака; `projects/agent-kit/assets/checks/flow-decision.mjs:scenariosOf` — номера текста с развёрнутыми диапазонами; `projects/agent-kit/assets/checks/flow-decision.mjs:newScenariosOf` — номера после «новые:» («new:») до «;» или конца ячейки; `projects/agent-kit/assets/checks/plan-claims.mjs:claimsFault` — отказ занятому новому номеру; `projects/agent-kit/assets/task-flow/measure/design.mjs:budgetGaps` — новые наборы не считаются новыми файлами кода; `projects/agent-kit/assets/checks/plan-commands.mjs:planAsk` и `projects/agent-kit/assets/task-flow/source/records.mjs:fingerprintFault` — тексты отказа ведут к ролям и `plan-red` |
| Dependencies | `plan-revised.mjs` берёт только `stepsOfPlan` из `work-steps-lib.mjs`: ни диска, ни движка; `flow-plan.mjs` и `flow-guard.mjs` берут `plan-revised.mjs`; `flow-plan.mjs` берёт `replacedCheck` из `flow-step.mjs`, откуда уже берёт `runCheck`; `plan-claims.mjs` берёт `newScenariosOf` из `flow-decision.mjs`; `flow-decision.mjs` и `design.mjs` новых импортов не берут |
| Coupling | `projects/agent-kit/assets/checks/plan-revised.mjs` исходящие 0 → 1; `projects/agent-kit/assets/checks/flow-plan.mjs` исходящие 9 → 10; `projects/agent-kit/assets/checks/flow-guard.mjs` исходящие 2 → 3; `projects/agent-kit/assets/checks/flow-decision.mjs` исходящие 1 → 1; `projects/agent-kit/assets/checks/plan-claims.mjs` исходящие 2 → 3; `projects/agent-kit/assets/checks/plan-commands.mjs` исходящие 4 → 4; `projects/agent-kit/assets/task-flow/measure/design.mjs` исходящие 1 → 1; `projects/agent-kit/assets/task-flow/source/records.mjs` исходящие 3 → 3; `projects/agent-kit/tests/flow-decision.test.sh` исходящие 1 → 1; `projects/agent-kit/tests/plan-claims.test.sh` исходящие 3 → 3; `projects/agent-kit/tests/flow-design.test.sh` исходящие 2 → 2; `projects/agent-kit/tests/flow-step-guard.test.sh` исходящие 3 → 3; `projects/agent-kit/tests/flow-step-guard-lib.sh` исходящие 0 → 0; `projects/agent-kit/tests/plan-revised.test.sh` исходящие 0 → 1 |
| Patterns | Pure Fabrication — `projects/agent-kit/assets/checks/plan-revised.mjs:ownerRevisions`: решение «нужен ли владелец» нужно и `plan-red`, и хуку шагов, а `flow-plan.mjs` стоит на 462 строках из 500; отброшено: условие внутри `runPlanRed` и его копия в `judgeProgress` |
| Terms | новых слов нет: метка одобрения, действующий план, строка пересмотра, строка признака уже стоят в спеке домена |
| Input | действующий план после одобрения: с заменой проверки шага, красной на дереве коммита плана, — держит; со строкой «Файл добавлен», со строкой «превышение» о пути и со строкой «превышение» о наборе, который не несёт номер сценария, когда ни набора, ни номера нет в строке признака, — держат, также из текста коммита после плана; ответ владельца в записи другой сессии — держит. Не держат: «отказ от шага N», «отказ от этапа 2», «waived step 2.1», «превышение» или «отказ от сценария» с номером или набором из строки признака, строка со словом владельца, замена проверки шага из строки признака, замена на проверку, которая называет папку задачи, замена на проверку, зелёную до работы, изменённый разбор, дерево без ролей, роли без `ok` на новый отпечаток. Строка Input с диапазоном «SC-AK-A…SC-AK-B», «SC-AK-A…B», «SC-AK-A–B», «SC-AK-A — SC-AK-B»; обратный диапазон, диапазон длиннее 100 номеров и концы с разными префиксами дают два конца. Номер после «новые:» или «Новые:», уже стоящий заголовком в любом `scenarios.md` дерева, отказан; номер-ссылка проходит. Новый набор тестов рядом с бюджетом «new code files: 0». Новые: SC-AK-2187…SC-AK-2192, `projects/agent-kit/tests/plan-revised.test.sh`, `projects/agent-kit/tests/flow-decision.test.sh`, `projects/agent-kit/tests/plan-claims.test.sh`, `projects/agent-kit/tests/flow-design.test.sh`, `projects/agent-kit/tests/flow-step-guard.test.sh` |
| Bounds | метка без ответа владельца не пишется: новая метка хранит место его прежнего ответа, и этот ответ держит одобрение по `approvalOf`; судья метки `approvalFault` не меняется и не читает записи ролей; путь через окно владельца не требует красной замены, как сегодня; план эпика держит метку как сегодня; любая правка коммита плана — новое одобрение; новый номер без слова «новые:» не судится |
| Priority | надёжность одобрения над числом окон: при сомнении — к владельцу; строка, которую роли не прочли, метку не держит |
| Budget | `projects/agent-kit/assets/checks/plan-revised.mjs` до 90; `projects/agent-kit/assets/checks/flow-plan.mjs` до 498; `projects/agent-kit/assets/checks/flow-guard.mjs` до 499; `projects/agent-kit/assets/checks/flow-decision.mjs` до 180; `projects/agent-kit/assets/checks/plan-claims.mjs` до 150; `projects/agent-kit/assets/checks/plan-commands.mjs` до 222; `projects/agent-kit/assets/task-flow/measure/design.mjs` до 262; `projects/agent-kit/assets/task-flow/source/records.mjs` плюс 2; `projects/agent-kit/tests/plan-revised.test.sh` до 220; `projects/agent-kit/tests/flow-step-guard.test.sh` до 460; `projects/agent-kit/tests/flow-step-guard-lib.sh` плюс 2; `projects/agent-kit/tests/flow-design.test.sh` до 430; копии в `tools/` на строку длиннее источника; new code files: 1; new dependencies: 0 |

## Task footprint

| What              | Where |
| ----------------- | ----- |
| Specs (правится)  | `docs/specs/agent-kit/turn-guards/plan-read/scenarios.md`, `docs/specs/agent-kit/turn-guards/plan-read/implementation.md`, `docs/specs/agent-kit/turn-guards/flow-script/scenarios.md`, `docs/specs/agent-kit/turn-guards/flow-script/spec.md`, `docs/specs/agent-kit/turn-guards/flow-script/implementation.md` |
| Code (правится)   | `projects/agent-kit/assets/checks/plan-revised.mjs`, `projects/agent-kit/assets/checks/flow-plan.mjs`, `projects/agent-kit/assets/checks/flow-guard.mjs`, `projects/agent-kit/assets/checks/flow-decision.mjs`, `projects/agent-kit/assets/checks/plan-claims.mjs`, `projects/agent-kit/assets/checks/plan-commands.mjs`, `projects/agent-kit/assets/checks/decision-table.json`, `projects/agent-kit/assets/task-flow/measure/design.mjs`, `projects/agent-kit/assets/task-flow/source/records.mjs`, `projects/agent-kit/tests/plan-revised.test.sh`, `projects/agent-kit/tests/flow-decision.test.sh`, `projects/agent-kit/tests/plan-claims.test.sh`, `projects/agent-kit/tests/flow-design.test.sh`, `projects/agent-kit/tests/flow-step-guard.test.sh`, `projects/agent-kit/tests/flow-step-guard-lib.sh`, `projects/agent-kit/CHANGELOG.md`, `tools/flow-plan.mjs`, `tools/flow-guard.mjs`, `tools/flow-decision.mjs`, `tools/plan-claims.mjs`, `tools/plan-commands.mjs`, `tools/decision-table.json`, `tools/task-flow/measure/design.mjs`, `tools/task-flow/source/records.mjs` |
| Rules (правится)  | `projects/agent-kit/assets/patterns/code-design-choose.md`, `projects/agent-kit/assets/samples/tasks/_template/plan.md`, `projects/agent-kit/assets/pitfalls/task-flow-plan.md`, `projects/agent-kit/assets/pitfalls/task-flow-resume.md` |

## What counts as done

- Строка пересмотра, которую роли прочли с `ok`, держит одобрение и в сессии без ответа владельца: `plan-red`
  переписывает метку с прежним местом ответа, а новая проверка заменённого шага красная на дереве коммита плана.
- Строки владельца, изменённый разбор, дерево без ролей и замена на зелёную проверку метку не держат.
- Хук шагов открывает окно только на замену проверки шага из строки признака.
- Диапазон сценариев разворачивается во все номера; занятый номер после «новые:» отказан при записи плана, и
  форма строки Input называет это слово.
- Новый набор тестов не считается новым файлом кода, форма бюджета говорит это.

## Stages

### 1. Диапазон и новые номера

- **Steps:**
    1. Номера текста с развёрнутыми диапазонами
       Check: `node -e "import('./projects/agent-kit/assets/checks/flow-decision.mjs').then((m) => console.log(m.scenariosOf('SC-AK-1…SC-AK-3; SC-AK-7…8; SC-AK-11–12; SC-AK-20 — SC-AK-21; SC-AK-9…SC-AK-5').join(' ')))"` → `SC-AK-1 SC-AK-2 SC-AK-3 SC-AK-7 SC-AK-8 SC-AK-11 SC-AK-12 SC-AK-20 SC-AK-21 SC-AK-9 SC-AK-5`
    2. Номера после слова «новые:»
       Check: `node -e "import('./projects/agent-kit/assets/checks/flow-decision.mjs').then((m) => console.log(m.newScenariosOf('ссылка SC-AK-1; Новые: SC-AK-5…SC-AK-6, SC-AK-9; ещё SC-AK-2').join(' ')))"` → `SC-AK-5 SC-AK-6 SC-AK-9`
- **Readiness sign:** диапазон разворачивается во всех формах, новые номера отделены от ссылок.
- **Verified by:** `bash projects/agent-kit/tests/flow-decision.test.sh` — последняя строка с «0 провалов».

### 2. Занятый номер, бюджет и форма

- **Steps:**
    1. Занятый новый номер отказан
       Check: `node -e "import('./projects/agent-kit/assets/checks/plan-claims.mjs').then((m) => console.log(m.claimsFault({ text: '| Input | новые: SC-AK-1, SC-AK-3 |', steps: [], expect: {}, lines: () => null, coupling: Object.assign(() => null, { judged: false }), taken: (n) => n === 'SC-AK-1' }).length))"` → = 1
    2. Занятые номера читаются из заголовков сценариев дерева
       Check: `grep -c 'scenarios.md' projects/agent-kit/assets/checks/plan-claims.mjs` → >= 1
    3. Бюджет новых файлов кода не считает наборы
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/flow-design.test.sh | grep -c 'ok .*SC-AK-2189'` → >= 1
    4. Форма бюджета говорит, что набор не считается
       Check: `set -o pipefail; cat projects/agent-kit/assets/patterns/code-design-choose.md projects/agent-kit/assets/samples/tasks/_template/plan.md | grep -c 'test suite is not counted'` → = 2
    5. Форма строки Input называет новые номера словом «new:»
       Check: `set -o pipefail; cat projects/agent-kit/assets/patterns/code-design-choose.md projects/agent-kit/assets/samples/tasks/_template/plan.md | grep -c 'new: SC-'` → >= 2
- **Readiness sign:** занятый новый номер отказан, ссылка проходит; набор не считается новым файлом; форма учит обоим.
- **Verified by:** `bash projects/agent-kit/tests/plan-claims.test.sh` — последняя строка с «0 провалов».

### 3. Метка после пересмотра

- **Steps:**
    1. Решение о строках владельца
       Check: `node -e "import('./projects/agent-kit/assets/checks/plan-revised.mjs').then((m) => console.log(m.ownerRevisions('- **Sign:** SC-AK-7 в наборе b.test.sh', ['- отказ от шага 2.1 — лишний', '- **Превышение:** набор a.test.sh не несёт SC-AK-5 — причина', '- waived step 1.2 — x', '- **Превышение:** набор b.test.sh не несёт SC-AK-7 — причина'], 'docs/tasks/x').length))"` → = 3
    2. `plan-red` переписывает метку по месту прежнего ответа
       Check: `grep -c 'ownerRevisions' projects/agent-kit/assets/checks/flow-plan.mjs` → >= 2
    3. Новая проверка заменённого шага запускается на дереве коммита плана
       Check: `grep -c 'replacedCheck' projects/agent-kit/assets/checks/flow-plan.mjs` → >= 2
    4. Хук шагов открывает окно только на замену из строки признака
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/flow-step-guard.test.sh | grep -c 'ok .*SC-AK-2192'` → >= 2
    5. Проба таблицы решений заменяет проверку из строки признака
       Check: `grep -c 'Sign:\*\*' projects/agent-kit/assets/checks/decision-table.json` → >= 1
    6. Тексты отказа ведут к ролям и `plan-red`
       Check: `set -o pipefail; cat projects/agent-kit/assets/task-flow/source/records.mjs projects/agent-kit/assets/checks/plan-commands.mjs | grep -c 'then plan-red'` → >= 2
- **Readiness sign:** пересмотр, прочитанный ролями, держит метку и в другой сессии; строки владельца её снимают.
- **Verified by:** `bash projects/agent-kit/tests/plan-revised.test.sh` — последняя строка с «0 провалов».

### 4. Сценарии, спеки, тексты, раскладка

- **Steps:**
    1. Сценарии в наборах
       Check: `set -o pipefail; grep -lE 'SC-AK-(218[789]|219[012])' projects/agent-kit/tests/flow-decision.test.sh projects/agent-kit/tests/plan-claims.test.sh projects/agent-kit/tests/flow-design.test.sh projects/agent-kit/tests/plan-revised.test.sh projects/agent-kit/tests/flow-step-guard.test.sh | wc -l | tr -d ' '` → = 5
    2. Сценарии в спеке домена
       Check: `grep -cE '^### SC-AK-(218[789]|219[012])' docs/specs/agent-kit/turn-guards/plan-read/scenarios.md` → = 6
    3. Тексты о замене проверки называют чтение ролями и `plan-red`
       Check: `set -o pipefail; cat projects/agent-kit/assets/pitfalls/task-flow-plan.md projects/agent-kit/assets/pitfalls/task-flow-resume.md | grep -c 'plan-red keeps the approval'` → = 2
    4. Строка в журнале пакета
       Check: `grep -c 'Правка плана после одобрения' projects/agent-kit/CHANGELOG.md` → = 1
    5. Раскладка несёт новый модуль
       Check: `test -f tools/plan-revised.mjs` → exit 0
- **Readiness sign:** наборы зелёные, спеки и тексты говорят то же, что код, раскладка сходится с пакетом.
- **Verified by:** `pnpm run agent-kit:check` — «разложенное сходится с пакетом».

## What this work does not do

- Отходит от B2 эпика в одном: к владельцу идут ещё строка со словом владельца и замена на проверку, которая
  называет папку задачи. Без них шаг снимается заменой его проверки на подсчёт слов в ходе работы, и владелец
  об этом не знает. Обход маской пути или файлом вне папки держит только чтение ролями.
- Не меняет судью метки `approvalFault` и чтение записей ролей: решает только `plan-red`.
- Не меняет одобрение плана эпика: его правка после одобрения идёт к владельцу, как сегодня.
- Не трогает строку причины в плане и чтение разбора ролями эпика — это RT-3914.
- Не правит тексты правил из разборов RT-3915 и RT-3926 вне замены проверки — это RT-3938.
