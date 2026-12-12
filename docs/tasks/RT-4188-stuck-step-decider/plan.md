# Plan

**Task:** RT-4188 · **Branch:** RT-4188-stuck-step-decider
**Spec:** `docs/specs/agent-kit/decision-table/fork/spec.md`
**Behaviour:** changes
**Причина:** после одобрения плана у застрявшего шага единственный законный конец — слово владельца: вердикт хода (`flow-verdict.mjs:holdReason`) даёт меню владельцу, а движок (`flow-step.mjs:settleStep`) закрывает шаг только зелёной проверкой — #4188

## Points

- **A:** днём после одобрения плана шаг, дважды отказанный одной проверкой, и простой без вызова за отказом ведут к меню владельцу «отложить RT-N / подскажу путь»; отложить сам шаг движок не даёт.
- **This task reaches:** такой шаг закрывает решатель `fork.mjs`: он выбирает путь или вариант «отложить шаг N.M» и пишет запись отсрочки рядом с отметками движка, а движок принимает шаг с такой записью как отложенный решателем и называет его в выводе.
- **Sign:** `bash projects/agent-kit/tests/turn-exit-guard.test.sh` — случаи SC-AK-2746: вердикт хода после плана называет решатель, фразы меню владельцу нет; `bash projects/agent-kit/tests/flow-stage.test.sh` — случаи SC-AK-2748: шаг с записью решателя проходит `step N.M`, `step --done` и этап, шаг со строкой, вписанной рукой, остаётся красным. Видит исполнитель и ревью.
- **Milestone G of the epic:** после одобрения плана владельца не тревожит ни одно окно (`docs/plans/agent-decides-alone.md`, точка B RT-4188).
- **Metric:** нет: ремонт — после плана у застрявшего шага не было конца без владельца.

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | `projects/agent-kit/assets/checks/fork.mjs:main` — при выборе варианта «отложить шаг N.M» пишет запись отсрочки шага; отсрочка `postpone` и другой вариант записи не пишут. `projects/agent-kit/assets/task-flow/source/marks.mjs:open` (вызовы не меняются) — показывает ещё `deferral(branch, number)` и `writeDeferral(branch, number, record)`, файл `rt-kit/deferred/<ветка>/<N.M>.json`. `projects/agent-kit/assets/checks/flow-step.mjs:settleStep` — при красной проверке и записи отсрочки шага пишет отметку `matched: true` с полем `deferred` и ставит шагу `[x]`; `flow-step.mjs:stepLine` — у такого шага пишет «отложен решателем» вместо «совпало». `projects/agent-kit/assets/checks/flow-verdict.mjs:holdReason` — днём после одобрения плана при причинах `forbidden` и `idle` называет ход решателя вместо меню владельцу. `projects/agent-kit/assets/checks/task-flow-script.mjs:runVerdict` — передаёт в `holdReason` признак одобренного плана из `measure.plan.approved`. `projects/agent-kit/assets/checks/flow-guard.mjs:shellWrites` — запись отсрочки, как и отметки, не пишется командой оболочки |
| Dependencies | `fork.mjs` берёт `marks.mjs` поздним импортом, как `plan-drift.mjs`; `flow-step.mjs` читает запись через переданный источник `marks`, новых импортов нет; `flow-verdict.mjs` новых импортов не берёт |
| Coupling | `projects/agent-kit/assets/checks/fork.mjs` outgoing 0 → 0; `projects/agent-kit/assets/task-flow/source/marks.mjs` outgoing 0 → 0; `projects/agent-kit/assets/checks/flow-step.mjs` outgoing 3 → 3; `projects/agent-kit/assets/checks/flow-verdict.mjs` outgoing 3 → 3; `projects/agent-kit/assets/checks/task-flow-script.mjs` outgoing 18 → 18; `projects/agent-kit/assets/checks/flow-guard.mjs` outgoing 5 → 5; cycles none; imports past the entry none |
| Patterns | Information Expert — `projects/agent-kit/assets/task-flow/source/marks.mjs:open`: записи движка живут у источника отметок, под защитой проверки записи; отброшено: строка `(fork.mjs)` в прогрессе как доказательство — её пишет рукой кто угодно. Отметка `matched: true` с полем `deferred` — `projects/agent-kit/assets/checks/flow-step.mjs:settleStep`: семь читателей отметки принимают конец шага без правки; отброшено: новый знак шага `[-]` и новое поле, которое читают семь мест |
| Terms | «шаг, отложенный решателем» — шаг, чью красную проверку закрыла запись отсрочки `fork.mjs`; слово вводит статья спеки решателя |
| Input | запись отсрочки: пишет только `fork.mjs` при выборе варианта, равного «отложить шаг N.M»; отсрочка `postpone`, выбор другого варианта и строка `(fork.mjs)`, вписанная рукой без записи, шаг не закрывают; запись другого шага не закрывает этот. Вердикт: одобренный и неодобренный план, день и ночь, причины `forbidden` и `idle`. Выход из хода: текст решателя проходит через `turn-exit-guard.sh` без `menu_due=yes`. new: SC-AK-2746…SC-AK-2749; `projects/agent-kit/tests/fork.test.sh`, `projects/agent-kit/tests/turn-exit-guard.test.sh`, `projects/agent-kit/tests/flow-stage.test.sh`, `projects/agent-kit/tests/decide-binary.test.sh` |
| Bounds | до одобрения плана меню владельцу остаётся; ночь идёт по правилу `autonomous-work`, как сейчас; отсрочку задачи в плане эпика по-прежнему ставит только слово владельца (`flow-guard.mjs:judgeDefer` не меняется); ручная отметка шага по-прежнему отказывается; строки решателя в прогрессе по-прежнему пишет `fork.mjs` |
| Priority | надёжность над краткостью: шаг закрывает только запись решателя, которую оболочкой и правкой не подделать, а при сомнении шаг остаётся открытым |
| Budget | `projects/agent-kit/assets/checks/fork.mjs` plus 14; `projects/agent-kit/assets/task-flow/source/marks.mjs` plus 4; `projects/agent-kit/assets/checks/flow-step.mjs` plus 12; `projects/agent-kit/assets/checks/flow-verdict.mjs` plus 14; `projects/agent-kit/assets/checks/task-flow-script.mjs` plus 2; `projects/agent-kit/assets/checks/flow-guard.mjs` plus 1; new code files: 0; new dependencies: 0 |

## Task footprint

| What              | Where                         |
| ----------------- | ----------------------------- |
| Specs (правится)  | `docs/specs/agent-kit/decision-table/fork/spec.md`, `docs/specs/agent-kit/decision-table/fork/scenarios.md`, `docs/specs/agent-kit/decision-table/fork/implementation.md` |
| Laws              | `docs/constitution/work-conduct.md` |
| Rules             | `.claude/skills/task-flow/`, `.claude/skills/task-delivery-loop/` |
| Code (правится)   | `projects/agent-kit/assets/checks/fork.mjs`, `projects/agent-kit/assets/task-flow/source/marks.mjs`, `projects/agent-kit/assets/checks/flow-step.mjs`, `projects/agent-kit/assets/checks/flow-verdict.mjs`, `projects/agent-kit/assets/checks/task-flow-script.mjs`, `projects/agent-kit/assets/checks/flow-guard.mjs` |
| Tests (правится)  | `projects/agent-kit/tests/fork.test.sh`, `projects/agent-kit/tests/turn-exit-guard.test.sh`, `projects/agent-kit/tests/flow-stage.test.sh`, `projects/agent-kit/tests/decide-binary.test.sh` |

## What counts as done

- `fork.mjs`, выбрав «отложить шаг N.M», пишет запись отсрочки шага; при отсрочке `postpone` и другом варианте записи нет.
- `step N.M` при красной проверке и записи отсрочки этого шага пишет отметку с `deferred`, ставит `[x]` и выводит «отложен решателем»; `step --done` и этап её не стирают; строка `(fork.mjs)`, вписанная рукой без записи, шаг не закрывает.
- Днём после одобрения плана вердикт хода при дважды отказанном шаге и при простое называет `fork.mjs` с вопросом о шаге и вариантом «отложить шаг N.M», фразы «The one move is the owner's menu:» в нём нет; до плана и ночью текст прежний.
- Выход из хода с таким текстом не зовёт владельца.
- Статья спеки решателя, сценарии SC-AK-2746…SC-AK-2749 и привязка стоят; `node tools/check-specs.mjs` и `pnpm run agent-kit:check` зелёные.

## Stages

### 1. Решатель пишет запись отсрочки шага

- **Steps:**
    1. Решатель пишет запись отсрочки при выборе «отложить шаг N.M»
       Check: `set -o pipefail; grep -q 'SC-AK-2747' projects/agent-kit/tests/fork.test.sh && bash projects/agent-kit/tests/fork.test.sh 2>&1 | tail -1` → /^fork: \d+ ok, 0 провалов$/
- **Readiness sign:** настоящий вызов `fork.mjs` с вариантом «отложить шаг 2.1» оставляет запись, отсрочка `postpone` — нет.
- **Verified by:** `bash projects/agent-kit/tests/fork.test.sh` — итог без провалов.

### 2. Движок принимает шаг, отложенный решателем

- **Steps:**
    1. Команда шага, пересчёт и этап принимают шаг с записью решателя
       Check: `set -o pipefail; grep -q 'SC-AK-2748' projects/agent-kit/tests/flow-stage.test.sh && bash projects/agent-kit/tests/flow-stage.test.sh 2>&1 | tail -1` → /^the stage measured by one call: \d+ ok, 0 провалов$/
- **Readiness sign:** шаг с записью проходит `step N.M`, `step --done` и этап со строкой «отложен решателем»; шаг со строкой без записи остаётся красным.
- **Verified by:** `bash projects/agent-kit/tests/flow-stage.test.sh` — итог без провалов.

### 3. Вердикт хода после плана называет решатель

- **Steps:**
    1. Вердикт хода днём после одобрения плана называет решатель вместо меню владельцу
       Check: `set -o pipefail; grep -q 'SC-AK-2746' projects/agent-kit/tests/turn-exit-guard.test.sh && bash projects/agent-kit/tests/turn-exit-guard.test.sh 2>&1 | tail -1` → /^проверка выхода из хода: \d+ ok, 0 провалов$/
    2. Выход из хода с текстом решателя не зовёт владельца
       Check: `set -o pipefail; grep -q 'SC-AK-2749' projects/agent-kit/tests/decide-binary.test.sh && bash projects/agent-kit/tests/decide-binary.test.sh 2>&1 | tail -1` → /^decide-binary: \d+ ok, 0 провалов$/
- **Readiness sign:** случаи SC-AK-2746 и SC-AK-2749 зелёные, прежние случаи меню до плана и ночью не тронуты.
- **Verified by:** `bash projects/agent-kit/tests/turn-exit-guard.test.sh` — итог без провалов.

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
