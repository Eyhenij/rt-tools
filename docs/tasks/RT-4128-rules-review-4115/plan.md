# План

**Task:** RT-4128 · **Branch:** RT-4128-rules-review-4115
**Путь:** полный · проверки и хук пакета правил, тексты правил
**Spec:** `docs/specs/agent-kit/turn-guards/flow-script/guard/spec.md`
**Behaviour:** changes
**Причина:** инструменты и тексты правил расходятся в шести местах, и исполнитель узнаёт об этом отказом уже после работы — `docs/archive/RT-4115-session-entry-weight.md`

## Точки

- **A:** шесть мест, где проверка молча не принимает написанное или текст о ней молчит: число в кавычках, каталог в следе, строка превышения, ответ роли рядом со вторым кругом, шаги 9 и 12 цикла, пробельное значение в проверке повторов. В RT-4115 заменены проверки шагов, десятки файлов дописаны строкой «Файл добавлен», набор перед отправкой рядом со вторым кругом краснел из-за ещё не пришедшего ответа роли.
- **Эта задача доводит до:** план с такой проверкой или таким следом отказан при записи и назван; ожидание ответа роли не красит набор; тексты называют остальные места.
- **Признак:** `node tools/task-flow-script.mjs plan-check <план>` на плане с числом в кавычках и с каталогом в следе печатает обе строки; запуск набора с ожидающим шагом кончается кодом 102, тяжёлый шаг в нём прошёл — видит исполнитель.
- **Milestone G of the epic:** отказов не больше 5 на сессию — веха G в `docs/plans/step-engine.md`; задача снимает эти шесть причин; гипотезу проверит отчёт дня 2 сравнением отказов до и после.
- **Metric:** нет: починка шести мест, названных разбором RT-4115.

## Решение

| Part | What is chosen |
| --- | --- |
| Modules | `projects/agent-kit/assets/checks/flow-plan.mjs:formProblems` — отказ формы проверки шага, к трубе и счёту отсутствия добавлено число в кавычках. `projects/agent-kit/assets/checks/plan-drift.mjs:footprintProblems` — ячейки правимых строк следа, которые сверка ветки не читает; что из них каталог, спрашивает у переданного аргумента. `projects/agent-kit/assets/checks/plan-drift.mjs:taskFault` — отличает недостающий ответ роли от отказа. `projects/agent-kit/assets/checks/plan-drift.mjs:runDriftCommand` вызовы не меняются — код выхода по этому различию. `projects/agent-kit/assets/hooks/git-guard-push-ahead.sh:pending_code` — шаг с кодом ожидания не красный. `projects/agent-kit/assets/checks/check-dupes.mjs:valueOf` — значение литерала без служебных знаков |
| Dependencies | `flow-plan.mjs` берёт `footprintProblems` у `plan-drift.mjs`, где живёт правило точного пути; обратно `plan-drift.mjs` его не импортирует; хук читает только код выхода команды, а не её текст |
| Coupling | `projects/agent-kit/assets/checks/flow-plan.mjs` исходящие 10 → 11; `projects/agent-kit/assets/checks/plan-drift.mjs` исходящие 0 → 0; `projects/agent-kit/assets/checks/check-dupes.mjs` исходящие 1 → 1; `projects/agent-kit/assets/hooks/git-guard-push-ahead.sh` исходящие 5 → 5; циклов нет; импортов мимо входа нет |
| Patterns | Information Expert — `projects/agent-kit/assets/checks/plan-drift.mjs:footprintProblems`; правило «что называет файл» уже живёт в `exact` этого модуля; dropped: второй разбор пути в проверке плана |
| Terms | «ожидает» (pending) — шаг набора, который ждёт ответа роли; слово стоит в спеке `push-ahead-copy` |
| Input | Ожидаемое шага: знак сравнения с числом или `exit` с кодом в обратных кавычках — отказ; без кавычек, слово и голое число в кавычках — проход. След, строка «(правится)»: каталог с чертой на конце и без неё, маска со звёздочкой, фигурными скобками или вопросом, путь с символом через двоеточие, голое слово — отказ; файл и ещё не созданный файл — проход; строка без знака и шаблон, который заполняют правками, не судятся. Отправка: ответа роли на этот итог нет — код 8; ответ с расхождением или без снятой причины — код 1. Набор: только ожидание — 102; ожидание и красный — число красных; ожидание и правка копии — 101. Литерал: из одних служебных и пробельных знаков — не значение, слово — значение. new: SC-AK-2562…SC-AK-2566; SC-AK-2168 как образец; `projects/agent-kit/tests/flow-plan-forms.test.sh`, `projects/agent-kit/tests/plan-drift-pending.test.sh`, `projects/agent-kit/tests/push-ahead-copy.test.sh`, `projects/agent-kit/tests/checks-dupes.test.sh` |
| Bounds | Одобренный план новыми формами не судится; проверка отправки по-прежнему отказывает без ответа роли: код 8 для неё такой же отказ, как 1; последняя строка зелёного запуска и код 0 не меняются, разбор папки по ожидающему запуску не проходит; движок шагов `flow-step.mjs` не правится |
| Priority | надёжность над скоростью: ожидающий запуск не зелёный, повтор после ответа роли идёт по готовым отметкам |
| Budget | `projects/agent-kit/assets/checks/flow-plan.mjs` до 499 строк; `projects/agent-kit/assets/checks/plan-drift.mjs` плюс 25; `projects/agent-kit/assets/checks/check-dupes.mjs` плюс 10; `projects/agent-kit/assets/hooks/git-guard-push-ahead.sh` плюс 25; `projects/agent-kit/tests/plan-drift.test.sh` плюс 0 — набор у потолка 500, новые случаи идут в `projects/agent-kit/tests/plan-drift-pending.test.sh`; new code files: 0; new dependencies: 0 |

## След задачи

| Что | Где |
| --- | --- |
| Code (правится) | `projects/agent-kit/assets/checks/flow-plan.mjs`, `projects/agent-kit/assets/checks/plan-drift.mjs`, `projects/agent-kit/assets/checks/check-dupes.mjs`, `projects/agent-kit/assets/hooks/git-guard-push-ahead.sh` |
| Эпик (правится) | `docs/plans/step-engine.md` |
| Наборы (правится) | `projects/agent-kit/tests/flow-plan-forms.test.sh`, `projects/agent-kit/tests/plan-drift.test.sh`, `projects/agent-kit/tests/plan-drift-pending.test.sh`, `projects/agent-kit/tests/push-ahead-copy.test.sh`, `projects/agent-kit/tests/checks-dupes.test.sh` |
| Тексты пакета (правится) | `projects/agent-kit/assets/rules/task-flow-plan.md`, `projects/agent-kit/assets/pitfalls/task-flow-plan.md`, `projects/agent-kit/assets/patterns/code-design-choose.md`, `projects/agent-kit/assets/samples/tasks/_template/plan.md` |
| Тексты дерева (правится) | `.claude/skills/task-delivery-loop/SKILL.md`, `.claude/skills/task-delivery-loop/pitfalls.md`, `.claude/skills/task-delivery-loop/GUARDS.md`, `.claude/skills/task-delivery-loop/implementation.md`, `.claude/skills/task-flow-plan/implementation.md`, `.claude/rt-kit/overrides/samples/tasks/_template/plan.md` |
| Specs (правится) | `docs/specs/agent-kit/turn-guards/flow-script/guard/spec.md`, `docs/specs/agent-kit/turn-guards/flow-script/guard/scenarios.md`, `docs/specs/agent-kit/turn-guards/flow-script/guard/implementation.md`, `docs/specs/agent-kit/turn-guards/plan-read/plan-drift/spec.md`, `docs/specs/agent-kit/turn-guards/plan-read/plan-drift/scenarios.md`, `docs/specs/agent-kit/turn-guards/plan-read/plan-drift/implementation.md`, `docs/specs/agent-kit/push-ahead-copy/spec.md`, `docs/specs/agent-kit/push-ahead-copy/scenarios.md`, `docs/specs/agent-kit/push-ahead-copy/implementation.md`, `docs/specs/agent-kit/checks/spec.md`, `docs/specs/agent-kit/checks/scenarios.md`, `docs/specs/agent-kit/checks/implementation.md` |
| Laws | `docs/constitution/work-conduct.md` |

## What counts as done

- Каждый из шести пунктов просьбы исправлен: 1, 2, 4 и 6 — в инструменте со сценарием, 1, 2, 3, 4 и 5 — в тексте.
- `pnpm run agent-kit:check` чистый, четыре набора зелёные.

## Этапы

### 1. Проверки плана и набора

- **Steps:**
    1. Проверка плана называет число или код выхода в кавычках и каталог в правимой строке следа; набор несёт SC-AK-2564 и SC-AK-2565
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/flow-plan-forms.test.sh 2>&1 | grep -cE 'SC-AK-256[45]'` → >= 8
    2. Отправка без ответа роли отказывает кодом ожидания, а с найденным расхождением — прежним кодом; набор несёт SC-AK-2566
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/plan-drift-pending.test.sh 2>&1 | grep -c 'SC-AK-2566'` → >= 3
    3. Запуск набора с ожидающим шагом не держит тяжёлый шаг и кончается кодом 102; набор несёт SC-AK-2562
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/push-ahead-copy.test.sh 2>&1 | grep -c 'SC-AK-2562'` → >= 4
    4. Повтором не считается значение из одних пробельных знаков; набор несёт SC-AK-2563
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/checks-dupes.test.sh 2>&1 | grep -c 'SC-AK-2563'` → >= 2
- **Readiness sign:** четыре набора и прежний набор сверки зелёные, новые сценарии в них стоят.
- **Verified by:** `bash projects/agent-kit/tests/flow-plan-forms.test.sh` — ноль провалов.

### 2. Тексты

- **Steps:**
    1. Правило `task-flow-plan` говорит, что число пишется без кавычек; разложено
       Check: `set -o pipefail; grep -l 'A number is written bare' projects/agent-kit/assets/rules/task-flow-plan.md .claude/skills/task-flow-plan/SKILL.md | wc -l` → = 2
    2. Холодная часть `task-flow-plan` говорит, что след называет файлы, а шаблон плана показывает файлы
       Check: `set -o pipefail; grep -lE 'The footprint names files|projects/<package>/<file>' projects/agent-kit/assets/pitfalls/task-flow-plan.md .claude/skills/task-flow-plan/pitfalls.md .claude/rt-kit/overrides/samples/tasks/_template/plan.md docs/tasks/_template/plan.md | wc -l` → = 4
    3. Паттерн `code-design-choose` показывает строку превышения строк
       Check: `set -o pipefail; grep -l '65 → 77 строк' projects/agent-kit/assets/patterns/code-design-choose.md .claude/skills/code-design-choose/SKILL.md | wc -l` → = 2
    4. Холодная часть цикла говорит о коде 102, о знаке в «Цена» и «Отменено», об ответе роли после правки хода работы и о `step --done --pr`
       Check: `F=.claude/skills/task-delivery-loop/pitfalls.md; grep -q 'code 102' $F && grep -q 'a dash is refused' $F && grep -q 'asks the answer again' $F && grep -q 'step --done --pr' $F` → exit 0
- **Readiness sign:** пять текстов говорят новое, раскладка чистая.
- **Verified by:** `pnpm run agent-kit:check` — расхождений нет.

### 3. Описание

- **Steps:**
    1. Спеки несут новые сценарии и их привязки, проверка спек чистая
       Check: `set -o pipefail; node tools/check-specs.mjs >/dev/null 2>&1 && cat docs/specs/agent-kit/turn-guards/flow-script/guard/scenarios.md docs/specs/agent-kit/push-ahead-copy/scenarios.md docs/specs/agent-kit/checks/scenarios.md docs/specs/agent-kit/turn-guards/plan-read/plan-drift/scenarios.md | grep -cE '^### SC-AK-256[2-6] '` → = 5
- **Readiness sign:** пять сценариев стоят в спеках.
- **Verified by:** `node tools/check-specs.mjs` — расхождений нет.

Сегодня проверки красные: новых сценариев и текстов нет ни в одном файле.

## What this work does not do

- Ловушку `tools/flow-step.mjs:progressOfStep` не правит — отдельная задача, сказано в поручении.
- Отметку «Цена» и «Отменено» раньше разбора папки не проверяет: говорит текст, шаг 2.4.
