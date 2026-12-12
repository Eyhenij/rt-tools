# Plan

**Task:** RT-4188 · **Branch:** RT-4188-stuck-step-decider
**Spec:** `docs/specs/agent-kit/decision-table/fork/spec.md`
**Behaviour:** changes
**Причина:** после одобрения плана у застрявшего шага единственный законный конец — слово владельца: вердикт хода (`flow-verdict.mjs:holdReason`) даёт меню владельцу, а движок (`flow-step.mjs:settleStep`) закрывает шаг только зелёной проверкой — #4188

## Points

- **A:** днём после одобрения плана шаг, дважды отказанный одной проверкой, и простой без вызова за отказом ведут к меню владельцу «отложить RT-N / подскажу путь»; отложить сам шаг движок не даёт.
- **This task reaches:** шаг, чью проверку движок дважды намерил красной под одобренным планом, закрывает решатель `fork.mjs`: он выбирает путь или вариант «отложить шаг N.M» и пишет запись отсрочки рядом с отметками движка, а движок принимает шаг с такой записью и называет его «отложен решателем»; простой после плана ведёт к ходу состояния, не к меню.
- **Sign:** `bash projects/agent-kit/tests/turn-exit-guard.test.sh` — случаи SC-AK-2746: вердикт хода после плана называет решатель, фразы меню владельцу нет; `bash projects/agent-kit/tests/flow-stage.test.sh` — случаи SC-AK-2748: шаг с записью решателя проходит `step N.M`, `step --done`, `step --done --pr` и этап, шаг без записи, с записью прежнего плана и со строкой, вписанной рукой, остаётся красным. Видит исполнитель и ревью.
- **Milestone G of the epic:** после одобрения плана владельца не тревожит ни одно окно (`docs/plans/agent-decides-alone.md`, точка B RT-4188).
- **Metric:** нет: ремонт — после плана у застрявшего шага не было конца без владельца.

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | `projects/agent-kit/assets/task-flow/source/marks.mjs:open` (вызовы не меняются) — показывает ещё `red(branch, number)`, `writeRed(branch, number, record)`, `deferral(branch, number)` и `writeDeferral(branch, number, record)`, файлы `rt-kit/red/<ветка>/<N.M>.json` и `rt-kit/deferred/<ветка>/<N.M>.json`; шапка файла называет их. `projects/agent-kit/assets/checks/flow-step.mjs:settleStep` — красный прогон шага считает в записи `red` с отпечатком плана по коммитам: прогон на коммите, который запись уже знает, счёт не растит; зелёный прогон запись снимает; при красной проверке и записи отсрочки с отпечатком плана шага пишет отметку `matched: true` с полем `deferred`, ставит шагу `[x]`, а в «получено» дописывает «, отложен решателем». `projects/agent-kit/assets/checks/fork.mjs:main` — при выборе варианта «отложить шаг N.M» (пометка « (Recommended)» не мешает) пишет запись отсрочки с отпечатком из записи `red`, только когда есть метка одобрения плана ветки и запись `red` шага насчитала два красных прогона; иначе — отказ решателя с причиной, строка не пишется. `projects/agent-kit/assets/checks/flow-verdict.mjs:holdReason` — днём после одобрения плана: при причине `forbidden` называет вызов решателя с вопросом о шаге и вариантами пути, `--reversible` и `--undo` у каждого, а вариант «отложить шаг N.M» — только для шага, чью проверку движок намерил красной на двух коммитах (запись `red`); при отказе другой проверки решатель выбирает путь; при `idle` — ход состояния без меню. `projects/agent-kit/assets/checks/task-flow-script.mjs:runVerdict` — передаёт в `holdReason` признак одобренного плана из `measure.plan.approved`. `projects/agent-kit/assets/hooks/deny-tail.sh:rt_after_plan_text` — ход решателя: «a bypass of the check is never one of them; it marks no step by hand, and a step is put off only by the option «отложить шаг N.M» after the engine measured its check red at two commits» вместо «a bypass of the check is never one of them; it neither postpones nor marks a step of the plan»; сценарий SC-AK-2742 и его тест меняются вместе с фразой. Метку одобрения `fork.mjs` читает так же, как `after-plan-call.sh`: файл метки одобрения ветки в папке меток |
| Dependencies | `fork.mjs` берёт `marks.mjs` поздним импортом, как `plan-drift.mjs`; `flow-step.mjs` пишет и читает записи через переданный источник `marks`, новых импортов нет; `flow-verdict.mjs` новых импортов не берёт; `deny-tail.sh` никого не подключает |
| Coupling | `projects/agent-kit/assets/checks/fork.mjs` outgoing 0 → 0; `projects/agent-kit/assets/task-flow/source/marks.mjs` outgoing 0 → 0; `projects/agent-kit/assets/checks/flow-step.mjs` outgoing 3 → 3; `projects/agent-kit/assets/checks/flow-verdict.mjs` outgoing 3 → 3; `projects/agent-kit/assets/checks/task-flow-script.mjs` outgoing 18 → 18; `projects/agent-kit/assets/hooks/deny-tail.sh` outgoing 0 → 0; cycles none; imports past the entry none |
| Patterns | Information Expert — `projects/agent-kit/assets/task-flow/source/marks.mjs:open`: записи движка живут у источника отметок, куда оболочка и правка не пишут (`flow-guard.mjs:shellGuards` и проверка пути меток); отброшено: строка `(fork.mjs)` в прогрессе как доказательство — её пишет рукой кто угодно. Отметка `matched: true` с полем `deferred` — `projects/agent-kit/assets/checks/flow-step.mjs:settleStep`: все читатели отметки и строки «· совпало» принимают конец шага без правки, а `step --done --pr` идёт через ту же `settleStep`; отброшено: новый знак шага `[-]` и новое поле, которое читают семь мест |
| Terms | «шаг, отложенный решателем» — шаг, который движок дважды намерил красным под одобренным планом и чью проверку закрыла запись отсрочки `fork.mjs`; слово вводит статья спеки решателя |
| Input | запись `red`: пишет только `settleStep`, два красных прогона одного плана на двух разных коммитах; два прогона на одном коммите (два вызова `step`, повтор `--done`, пересчёт перед запросом) — один; зелёный прогон и правка плана (другой отпечаток) счёт снимают. Вердикт при `forbidden` другой проверки без записи `red` шага варианта отсрочки не даёт. Запись отсрочки: пишет только `fork.mjs` при выборе «отложить шаг N.M» с меткой одобрения и двумя красными прогонами; без метки, при одном красном прогоне, при отсрочке `postpone`, при выборе пути записи нет; запись другого шага и запись прежнего плана шаг не закрывают; строка `(fork.mjs)` в прогрессе без записи не закрывает. Номер шага берётся из варианта целиком, а не из строки с днём. Вердикт: одобренный и неодобренный план, день и ночь, причины `forbidden` и `idle`, шаг известен и не известен. new: SC-AK-2746…SC-AK-2749; SC-AK-2742 меняется вместе с фразой хвоста; `projects/agent-kit/tests/fork.test.sh`, `projects/agent-kit/tests/turn-exit-guard.test.sh`, `projects/agent-kit/tests/flow-stage.test.sh`, `projects/agent-kit/tests/decide-binary.test.sh`, `projects/agent-kit/tests/after-plan-refusal.test.sh` |
| Bounds | до одобрения плана меню владельцу остаётся; ночь идёт по правилу `autonomous-work`, как сейчас; отсрочку задачи в плане эпика по-прежнему ставит только слово владельца (`flow-guard.mjs:judgeDefer` не меняется); ручная отметка шага по-прежнему отказывается; строки решателя в прогрессе по-прежнему пишет `fork.mjs`; читатели вывода шага (`flow-forecast.mjs`, `git-guard-delivery-rerun.sh`) не меняются |
| Priority | надёжность над краткостью: шаг закрывает только запись решателя за двумя красными прогонами движка, которую оболочкой и правкой не подделать, а при сомнении шаг остаётся открытым |
| Budget | `projects/agent-kit/assets/checks/fork.mjs` plus 24; `projects/agent-kit/assets/task-flow/source/marks.mjs` plus 8; `projects/agent-kit/assets/checks/flow-step.mjs` plus 20; `projects/agent-kit/assets/checks/flow-verdict.mjs` plus 16; `projects/agent-kit/assets/checks/task-flow-script.mjs` plus 2; `projects/agent-kit/assets/hooks/deny-tail.sh` plus 1; new code files: 0; new dependencies: 0 |

## Task footprint

| What              | Where                         |
| ----------------- | ----------------------------- |
| Specs (правится)  | `docs/specs/agent-kit/decision-table/fork/spec.md`, `docs/specs/agent-kit/decision-table/fork/scenarios.md`, `docs/specs/agent-kit/decision-table/fork/implementation.md` |
| Laws              | `docs/constitution/work-conduct.md` |
| Rules             | `.claude/skills/task-flow/`, `.claude/skills/task-delivery-loop/` |
| Code (правится)   | `projects/agent-kit/assets/checks/fork.mjs`, `projects/agent-kit/assets/task-flow/source/marks.mjs`, `projects/agent-kit/assets/checks/flow-step.mjs`, `projects/agent-kit/assets/checks/flow-verdict.mjs`, `projects/agent-kit/assets/checks/task-flow-script.mjs`, `projects/agent-kit/assets/hooks/deny-tail.sh` |
| Tests (правится)  | `projects/agent-kit/tests/fork.test.sh`, `projects/agent-kit/tests/turn-exit-guard.test.sh`, `projects/agent-kit/tests/flow-stage.test.sh`, `projects/agent-kit/tests/decide-binary.test.sh`, `projects/agent-kit/tests/after-plan-refusal.test.sh` |

## What counts as done

- Движок считает красные прогоны шага в записи `red` с отпечатком плана, по одному на коммит; зелёный прогон счёт снимает.
- `fork.mjs`, выбрав «отложить шаг N.M» с меткой одобрения и двумя красными прогонами, пишет запись отсрочки; в остальных случаях записи нет, а без метки или прогонов — отказ с причиной.
- `step N.M`, `step --done`, `step --done --pr` и этап при записи отсрочки этого плана пишут отметку с `deferred`, ставят `[x]`, строка кончается «· совпало» и несёт «отложен решателем»; без записи, с записью прежнего плана или со строкой в прогрессе шаг красный.
- Днём после одобрения плана вердикт хода при дважды отказанном шаге называет `fork.mjs` с вариантом «отложить шаг N.M», а при простое — ход состояния; фразы «The one move is the owner's menu:» в нём нет; до плана и ночью текст прежний.
- Выход из хода с таким текстом не зовёт владельца, а хвост отказа после плана не спорит с вариантом отсрочки шага.
- Статья спеки решателя, сценарии SC-AK-2746…SC-AK-2749 и привязка стоят; `node tools/check-specs.mjs` и `pnpm run agent-kit:check` зелёные.

## Stages

### 1. Движок считает красные прогоны, решатель пишет запись отсрочки

- **Steps:**
    1. Решатель пишет запись отсрочки шага только за двумя красными прогонами под одобренным планом
       Check: `set -o pipefail; grep -q 'SC-AK-2747' projects/agent-kit/tests/fork.test.sh && bash projects/agent-kit/tests/fork.test.sh 2>&1 | tail -1` → /^fork: \d+ ok, 0 провалов$/
- **Readiness sign:** настоящий вызов `fork.mjs` с вариантом «отложить шаг 2.1» оставляет запись только при метке одобрения и двух красных прогонах.
- **Verified by:** `bash projects/agent-kit/tests/fork.test.sh` — итог без провалов.

### 2. Движок принимает шаг, отложенный решателем

- **Steps:**
    1. Команда шага, пересчёт, пересчёт перед запросом и этап принимают шаг с записью решателя
       Check: `set -o pipefail; grep -q 'SC-AK-2748' projects/agent-kit/tests/flow-stage.test.sh && bash projects/agent-kit/tests/flow-stage.test.sh 2>&1 | tail -1` → /^the stage measured by one call: \d+ ok, 0 провалов$/
- **Readiness sign:** шаг с записью проходит все четыре пути со строкой «отложен решателем»; шаг без записи, с записью прежнего плана и со строкой в прогрессе остаётся красным.
- **Verified by:** `bash projects/agent-kit/tests/flow-stage.test.sh` — итог без провалов.

### 3. Вердикт хода и хвост отказа после плана называют решатель

- **Steps:**
    1. Вердикт хода днём после одобрения плана называет решатель вместо меню владельцу
       Check: `set -o pipefail; grep -q 'SC-AK-2746' projects/agent-kit/tests/turn-exit-guard.test.sh && bash projects/agent-kit/tests/turn-exit-guard.test.sh 2>&1 | tail -1` → /^проверка выхода из хода: \d+ ok, 0 провалов$/
    2. Выход из хода с текстом решателя не зовёт владельца
       Check: `set -o pipefail; grep -q 'SC-AK-2749' projects/agent-kit/tests/decide-binary.test.sh && bash projects/agent-kit/tests/decide-binary.test.sh 2>&1 | tail -1` → /^decide-binary: \d+ ok, 0 провалов$/
    3. Хвост отказа после плана называет отсрочку шага решателем
       Check: `set -o pipefail; grep -q 'is put off only by the option' projects/agent-kit/tests/after-plan-refusal.test.sh && bash projects/agent-kit/tests/after-plan-refusal.test.sh 2>&1 | tail -1` → /^after-plan-refusal: \d+ ok, 0 провалов$/
- **Readiness sign:** случаи SC-AK-2746 и SC-AK-2749 зелёные, прежние случаи меню до плана и ночью не тронуты, хвост и его тест говорят о варианте отсрочки шага.
- **Verified by:** `bash projects/agent-kit/tests/after-plan-refusal.test.sh` — итог без провалов.

### 4. Статья спеки и раскладка пакета

- **Steps:**
    1. Статья, сценарии и привязка застрявшего шага в спеке решателя
       Check: `set -o pipefail; grep -c '^### SC-AK-274[6-9] ' docs/specs/agent-kit/decision-table/fork/scenarios.md` → = 4
    2. Спеки сходятся с кодом
       Check: `node tools/check-specs.mjs` → exit 0
    3. Разложенное сходится с пакетом после раскладки
       Check: `set -o pipefail; pnpm run -s agent-kit:check 2>&1 | tail -1` → /^sync --check: разложенное сходится с пакетом v\d+\.\d+\.\d+$/
- **Readiness sign:** статья, четыре сценария и привязка стоят, проверки спек и раскладки зелёные.
- **Verified by:** `node tools/check-specs.mjs` — код выхода 0.

## What this work does not do

- Замену проверки шага после плана строкой решателя — RT-4189; она возьмёт ту же запись решателя.
- Окна разрешения после плана — RT-4190; отказы мимо таблицы решений — RT-4191.
- Отсрочку задачи решателем: «отложено» задачи в плане эпика остаётся словом владельца.
- Отсрочки шагов в теле запроса на слияние: их видно в прогрессе, архиве и выводе шага.
