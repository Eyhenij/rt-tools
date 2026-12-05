# План

**Задача:** RT-3914 · **Ветка:** RT-3914-cause-not-symptom-law
**Spec:** `docs/specs/agent-kit/turn-guards/plan-read/`
**Behaviour:** changes
**Причина:** правило не требовало от эпика из инцидента снимать названную им причину, принцип стоял лишь
частными местами, и ни одна проверка не сравнивала план с причиной — механизмы 3–5 разбора
`.claude/rt-kit/postmortems/2026-12-04-epic-fixed-symptom-plan-shown-four-times.md`

## Точки

- **A:** принцип «причина, а не симптом» стоит в пакете четырьмя частными местами: запись о поломке в законе о
  доставке, причина сбоя в законе о проверяемости, повторный запуск проверки в холодной части `testing`,
  повторное слияние базы в холодной части `git-workflow`. В разборе просьбы, плане, объявлении эпика, этапе и
  ревью его нет; план не называет причину, и ни одна проверка не сравнивает работу с ней. Эпик RT-3886,
  заведённый из инцидента 03.12, взялся за симптом при уже названной причине: его план (версия `c6ef47201`)
  получил окно без строки причины и без чтения разбора.
- **This task reaches:** закон о ходе работы первой статьёй требует снимать причину, а не симптом, и
  подтверждать её запуском; частные места ссылаются на него. Правила и образцы хода задачи, роль разбора
  инцидента и роли `product-strategist` и `goal-critic` называют, где в их шаге стоит причина. План задачи и
  план эпика несут строку причины с источником: запись плана задачи без неё отказана, окно о плане эпика без
  неё отказано. Когда источник причины эпика — путь разбора, окно стоит только после канонического чтения
  разбора ролями пути, и их ответ называет причину строкой «Cause:».
- **Sign:** в `bash projects/agent-kit/tests/flow-decision.test.sh` SC-AK-2265 (план без строки причины не
  записан) и SC-AK-2266 (формы источника); в `bash projects/agent-kit/tests/plan-proof.test.sh` SC-AK-2267
  (окно о плане эпика без строки причины или без чтения разбора отказано, план эпика RT-3886 из истории —
  тоже) и SC-AK-2268 (разбор прочитан ролями пути, ответ называет причину — окно стоит) — оба набора с 0
  провалов.
- **Milestone G of the epic:** выпуск пакета с законом и механизмами эпика RT-3913, поднятый в деревьях; эта
  задача — точка B3.
- **Metric:** нет: принцип стоял частными местами, и движок не требовал причины — это поломка правил, мера
  эпика «принято с первого раза plan-ask-guard: вверх» меряется после выпуска, строка 7 плана эпика.

## Решение

| Part | What is chosen |
| --- | --- |
| Modules | `projects/agent-kit/assets/checks/flow-decision.mjs:causeProblem` — отказ плану без строки «Причина:» («Cause:») в шапке или без источника в её абзаце: путь в обратных кавычках к файлу на диске, `#N`, ключ `RT-N`, слово владельца в «»; заглушка `<…>` — не источник; путь проверяет переданная доводом функция; `projects/agent-kit/assets/checks/flow-decision.mjs:causeSources` — пути `.md` источника строки причины; `projects/agent-kit/assets/checks/flow-plan.mjs:writtenPlanProblem` — зовёт `causeProblem` после решения, в той же строке; `projects/agent-kit/assets/checks/plan-proof.mjs:analysisFault` — роли пути, которые не прочли разбор канонически всеми частями или не назвали причину строкой «Cause:»/«Причина:» в ответе; `projects/agent-kit/assets/checks/plan-commands.mjs:planAsk` — окно о плане эпика зовёт `causeProblem` и `analysisFault` после доказательств плана |
| Dependencies | `flow-decision.mjs` новых импортов не берёт: диск приходит доводом; `flow-plan.mjs` берёт `causeProblem` из уже взятого `flow-decision.mjs`; `plan-proof.mjs` остаётся без импортов: записи, роли и отпечатки приходят доводами; `plan-commands.mjs` берёт `causeProblem`, `causeSources` из `flow-decision.mjs` и `analysisFault` из уже взятого `plan-proof.mjs` |
| Coupling | `projects/agent-kit/assets/checks/flow-decision.mjs` исходящие 1 → 1; `projects/agent-kit/assets/checks/flow-plan.mjs` исходящие 10 → 10; `projects/agent-kit/assets/checks/plan-proof.mjs` исходящие 0 → 0; `projects/agent-kit/assets/checks/plan-commands.mjs` исходящие 4 → 5; `projects/agent-kit/tests/flow-decision.test.sh` исходящие 1 → 1; `projects/agent-kit/tests/plan-proof.test.sh` исходящие 1 → 1; `projects/agent-kit/tests/plan-claims.test.sh` исходящие 3 → 3; `projects/agent-kit/tests/flow-step-guard-limits.test.sh` исходящие 3 → 3; `projects/agent-kit/tests/flow-plan-forms.test.sh` исходящие 1 → 1 |
| Patterns | Information Expert — `projects/agent-kit/assets/checks/flow-decision.mjs:causeProblem`: строки плана, которые судит запись, читает модуль разбора решения; отброшено: новый модуль ради одной строки. Information Expert — `projects/agent-kit/assets/checks/plan-proof.mjs:analysisFault`: доказательства чтения уже собирает `readProof`; отброшено: второй разбор записей ролей в `plan-commands.mjs` |
| Terms | причина — что сломано в корне проблемы, с источником: запись архива или разбор, карточка, слово владельца; разбор — запись инцидента в каталоге разборов или запись архива; слово «причина» уже стоит в законах о доставке и проверяемости |
| Input | план задачи при записи: строка «**Причина:** <текст> — `<путь>`» с путём на диске, «— #3914», «— RT-3866», «— слово владельца «…»», строка с переносом источника на следующую строку — проходят; строки нет, строка без источника, путь, которого нет на диске, заглушка «<причина> — `<путь>`» — отказ; план при заполнении заготовки не судится. Окно о плане эпика: без строки причины — отказ, план эпика RT-3886 из истории (`projects/agent-kit/tests/fixtures/plan-proof/epic-rt3886.md`) — отказ; источник — путь разбора `.md`: окно стоит, когда каждая роль пути из `product-strategist` и `goal-critic` прочла его вызовом `plan-read <путь>` всеми частями и её ответ несёт строку «Cause: <текст>»; без чтения, с чтением через `| head`, без строки «Cause:», файла разбора нет — отказ; роль, выключенная деревом, не нужна; источник без пути — окно как сегодня. Новые: SC-AK-2265…SC-AK-2268, `projects/agent-kit/tests/flow-decision.test.sh`, `projects/agent-kit/tests/plan-proof.test.sh` |
| Bounds | план задачи, одобренный до этой задачи, не судится: запись плана с меткой одобрения не судится, как сегодня; `plan-red` строку причины не требует; закон без путей и имён файлов; окно о плане задачи не меняется; ответ роли `PLAN-REVIEW <H> ok` не меняется; план эпика, одобренный до выпуска, требует строку только при следующем окне |
| Priority | простота над охватом: причина требуется строкой с источником, а её правоту судят роли, не движок |
| Budget | `projects/agent-kit/assets/checks/flow-decision.mjs` до 190; `projects/agent-kit/assets/checks/flow-plan.mjs` до 500; `projects/agent-kit/assets/checks/plan-proof.mjs` до 170; `projects/agent-kit/assets/checks/plan-commands.mjs` до 232; `projects/agent-kit/tests/flow-decision.test.sh` до 205; `projects/agent-kit/tests/plan-proof.test.sh` до 480; `projects/agent-kit/tests/plan-claims.test.sh` плюс 3; `projects/agent-kit/tests/flow-step-guard-limits.test.sh` плюс 3; `projects/agent-kit/tests/flow-plan-forms.test.sh` плюс 3; копии в `tools/` на строку длиннее источника; new code files: 0 — a test suite is not counted; new dependencies: 0 |

## Task footprint

| What              | Where |
| ----------------- | ----- |
| Specs (правится)  | `docs/specs/agent-kit/turn-guards/plan-read/scenarios.md`, `docs/specs/agent-kit/turn-guards/plan-read/implementation.md` |
| Laws (правится)   | `projects/agent-kit/assets/laws/work-conduct.md`, `projects/agent-kit/assets/laws/delivery.md`, `projects/agent-kit/assets/laws/verifiability.md`, `docs/constitution/work-conduct.md`, `docs/constitution/delivery.md`, `docs/constitution/verifiability.md` |
| Rules (правится)  | `projects/agent-kit/assets/rules/task-flow.md`, `projects/agent-kit/assets/rules/task-flow-plan.md`, `projects/agent-kit/assets/rules/epic-flow.md`, `projects/agent-kit/assets/patterns/task-flow-start.md`, `projects/agent-kit/assets/patterns/epic-flow-declare.md`, `projects/agent-kit/assets/agents/cargo-writer.md`, `projects/agent-kit/assets/agents/product-strategist.md`, `projects/agent-kit/assets/agents/goal-critic.md`, `projects/agent-kit/assets/pitfalls/testing.2.md`, `projects/agent-kit/assets/pitfalls/git-workflow.github.md`, `projects/agent-kit/assets/samples/tasks/_template/plan.md`, `.claude/skills/task-delivery-loop/SKILL.md` |
| Code (правится)   | `projects/agent-kit/assets/checks/flow-decision.mjs`, `projects/agent-kit/assets/checks/flow-plan.mjs`, `projects/agent-kit/assets/checks/plan-proof.mjs`, `projects/agent-kit/assets/checks/plan-commands.mjs`, `projects/agent-kit/tests/flow-decision.test.sh`, `projects/agent-kit/tests/plan-proof.test.sh`, `projects/agent-kit/tests/plan-claims.test.sh`, `projects/agent-kit/tests/flow-step-guard-limits.test.sh`, `projects/agent-kit/tests/flow-plan-forms.test.sh`, `projects/agent-kit/tests/fixtures/plan-proof/epic-rt3886.md`, `projects/agent-kit/CHANGELOG.md`, `tools/flow-decision.mjs`, `tools/flow-plan.mjs`, `tools/plan-proof.mjs`, `tools/plan-commands.mjs` |

## What counts as done

- Закон о ходе работы первой статьёй требует снимать причину, а не симптом; четыре частных места ссылаются на
  него.
- Шесть текстов хода задачи пакета, правило дерева `task-delivery-loop` и две роли называют, где стоит причина.
- Запись плана задачи без строки причины с источником отказана; окно о плане эпика без неё отказано, а с путём
  разбора в источнике стоит только после канонического чтения разбора ролями пути.

## Stages

### 1. Закон и тексты

- **Steps:**
    1. Статья закона о ходе работы
       Check: `set -o pipefail; awk '/^## Articles/{a=1;next} a&&/^- \*\*/{print;exit}' projects/agent-kit/assets/laws/work-conduct.md | grep -c 'removes the cause of a problem, not its symptom'` → = 1
    2. Частные места ссылаются на закон
       Check: `set -o pipefail; grep -l 'the law on work conduct' projects/agent-kit/assets/laws/delivery.md projects/agent-kit/assets/laws/verifiability.md projects/agent-kit/assets/pitfalls/testing.2.md projects/agent-kit/assets/pitfalls/git-workflow.github.md | wc -l | tr -d ' '` → = 4
    3. Тексты хода задачи называют причину и её источник
       Check: `set -o pipefail; grep -l 'the cause and its source' projects/agent-kit/assets/rules/task-flow.md projects/agent-kit/assets/rules/task-flow-plan.md projects/agent-kit/assets/rules/epic-flow.md projects/agent-kit/assets/patterns/task-flow-start.md projects/agent-kit/assets/patterns/epic-flow-declare.md projects/agent-kit/assets/agents/cargo-writer.md .claude/skills/task-delivery-loop/SKILL.md | wc -l | tr -d ' '` → = 7
    4. Роли сверяют работу с причиной и миссией
       Check: `set -o pipefail; grep -l 'the cause line' projects/agent-kit/assets/agents/product-strategist.md projects/agent-kit/assets/agents/goal-critic.md | wc -l | tr -d ' '` → = 2
    5. Шаблон плана несёт строку причины
       Check: `grep -c '^\*\*Cause:\*\*' projects/agent-kit/assets/samples/tasks/_template/plan.md` → = 1
- **Readiness sign:** закон, частные места, тексты хода задачи, роли и шаблон говорят о причине.
- **Verified by:** `pnpm run agent-kit:check` — «разложенное сходится».

### 2. Движок

- **Steps:**
    1. Отказ плану без строки причины
       Check: `node --input-type=module -e "const m = await import('./projects/agent-kit/assets/checks/flow-decision.mjs'); console.log(typeof m.causeProblem)"` → `function`
    2. Запись плана судит строку причины
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/flow-decision.test.sh 2>&1 | grep -c 'ok .*SC-AK-226[56]'` → >= 9
    3. Чтение разбора ролями эпика
       Check: `node --input-type=module -e "const m = await import('./projects/agent-kit/assets/checks/plan-proof.mjs'); console.log(typeof m.analysisFault)"` → `function`
    4. Окно о плане эпика ждёт строки причины и чтения разбора
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/plan-proof.test.sh 2>&1 | grep -c 'ok .*SC-AK-226[78]'` → >= 8
- **Readiness sign:** запись плана без причины и окно эпика без причины или без чтения разбора отказаны.
- **Verified by:** `bash projects/agent-kit/tests/flow-decision.test.sh` и `bash projects/agent-kit/tests/plan-proof.test.sh` — 0 провалов.

### 3. Сценарии, раскладка, журнал

- **Steps:**
    1. Сценарии спеки чтения плана
       Check: `grep -cE '^### SC-AK-226[5-8]' docs/specs/agent-kit/turn-guards/plan-read/scenarios.md` → = 4
    2. Закон разложен в дерево
       Check: `grep -c 'removes the cause of a problem, not its symptom' docs/constitution/work-conduct.md` → = 1
    3. Журнал пакета
       Check: `grep -c 'Причина, а не симптом' projects/agent-kit/CHANGELOG.md` → = 1
- **Readiness sign:** сценарии стоят, закон разложен, журнал назван.
- **Verified by:** `pnpm run check:specs` — код 0.

## What this work does not do

- Предел запуска плана и статьи спеки о пересмотре — RT-3947; тексты разборов правил — RT-3938; папка и набор
  перед отправкой — RT-3936; подпись коммита — RT-3937.
- Не судит правоту причины: её судят роли и владелец.
- Не требует строки причины у плана задачи, одобренного до выпуска.
- Не правит план эпика RT-3913: его строка причины встанет при следующей правке плана эпика, которую и так
  одобряет владелец.
