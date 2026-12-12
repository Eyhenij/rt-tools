# Plan

**Task:** RT-4188 · **Branch:** RT-4188-stuck-step-decider
**Spec:** `docs/specs/agent-kit/decision-table/fork/spec.md`
**Behaviour:** changes
**Причина:** после одобрения плана у застрявшего шага единственный законный конец — слово владельца: вердикт хода (`flow-verdict.mjs:holdReason`) даёт меню владельцу, а движок (`flow-step.mjs:settleStep`) закрывает шаг только зелёной проверкой — #4188

## Points

- **A:** днём после одобрения плана шаг, дважды отказанный одной проверкой, и простой без вызова за отказом ведут к меню владельцу «отложить RT-N / подскажу путь»; отложить сам шаг движок не даёт.
- **This task reaches:** такой шаг закрывает решатель `fork.mjs`: он выбирает путь или откладывает шаг строкой в прогрессе, а команда движка `step N.M` принимает эту строку как конец шага.
- **Sign:** `bash projects/agent-kit/tests/turn-exit-guard.test.sh` — случаи SC-AK-2746: вердикт хода после плана называет решатель, фразы меню владельцу нет; `bash projects/agent-kit/tests/flow-stage.test.sh` — случаи SC-AK-2747: шаг со строкой решателя отмечен движком. Видит исполнитель и ревью.
- **Milestone G of the epic:** после одобрения плана владельца не тревожит ни одно окно (`docs/plans/agent-decides-alone.md`, точка B RT-4188).
- **Metric:** нет: ремонт — после плана у застрявшего шага не было конца без владельца.

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | `projects/agent-kit/assets/checks/flow-verdict.mjs:holdReason` — днём после одобрения плана при причине меню называет ход решателя вместо меню владельцу. `projects/agent-kit/assets/checks/task-flow-script.mjs:runVerdict` — передаёт в `holdReason` признак одобренного плана из `measure.plan.approved`. `projects/agent-kit/assets/checks/work-steps-lib.mjs:deferralOf` — находит в прогрессе строку решателя `(fork.mjs)`, которая откладывает шаг N.M. `projects/agent-kit/assets/checks/flow-step.mjs:settleStep` — при красной проверке и такой строке пишет отметку шага с полем `deferred` и ставит шагу `[x]` |
| Dependencies | `flow-step.mjs` импортирует `work-steps-lib.mjs`, как и сейчас; `flow-verdict.mjs` новых импортов не берёт; `work-steps-lib.mjs` не импортирует никого |
| Coupling | `projects/agent-kit/assets/checks/flow-verdict.mjs` outgoing 3 → 3; `projects/agent-kit/assets/checks/flow-step.mjs` outgoing 3 → 3; `projects/agent-kit/assets/checks/work-steps-lib.mjs` outgoing 0 → 0; `projects/agent-kit/assets/checks/task-flow-script.mjs` outgoing 18 → 18; cycles none; imports past the entry none |
| Patterns | no pattern: признак одобренного плана — ещё одно поле объекта `menu`, как `night`; строка решателя ищется одной функцией рядом с `replacementsOf`, которая уже читает решения прогресса. Отброшено: новый знак шага `[-]` — его читают все разборщики шагов; новое поле, которое читают семь мест вместо `matched` |
| Terms | «шаг, отложенный решателем» — шаг, чью красную проверку закрыла строка `отлож… (fork.mjs)` с номером шага; слово вводит статья спеки решателя |
| Input | строки «Decisions along the way» прогресса: строка выбора `- **<день>: отложить шаг 2.1 (fork.mjs)** — …` и строка отсрочки `- **<день>: отложено (fork.mjs)** — … Вопрос: «Как закончить шаг 2.1 …»` принимаются; строка без `(fork.mjs)`, строка решателя с другим номером шага и строка решателя с выбранным путём не откладывают. Вердикт: одобренный и неодобренный план, день и ночь, причины `forbidden` и `idle`. new: SC-AK-2746…SC-AK-2748; `projects/agent-kit/tests/turn-exit-guard.test.sh`, `projects/agent-kit/tests/flow-stage.test.sh`, `projects/agent-kit/tests/decide-binary.test.sh` |
| Bounds | до одобрения плана меню владельцу остаётся; ночь идёт по правилу `autonomous-work`, как сейчас; отсрочку задачи в плане эпика по-прежнему ставит только слово владельца (`flow-guard.mjs:judgeDefer` не меняется); ручная отметка шага по-прежнему отказывается |
| Priority | надёжность над краткостью: строка решателя откладывает шаг, только когда называет его номер, а ошибка открывает шаг вместо владельца |
| Budget | `projects/agent-kit/assets/checks/flow-verdict.mjs` plus 12; `projects/agent-kit/assets/checks/flow-step.mjs` plus 12; `projects/agent-kit/assets/checks/work-steps-lib.mjs` plus 14; `projects/agent-kit/assets/checks/task-flow-script.mjs` plus 2; new code files: 0; new dependencies: 0 |

## Task footprint

| What              | Where                         |
| ----------------- | ----------------------------- |
| Specs (правится)  | `docs/specs/agent-kit/decision-table/fork/spec.md`, `docs/specs/agent-kit/decision-table/fork/scenarios.md`, `docs/specs/agent-kit/decision-table/fork/implementation.md` |
| Laws              | `docs/constitution/work-conduct.md` |
| Rules             | `.claude/skills/task-flow/`, `.claude/skills/task-delivery-loop/` |
| Code (правится)   | `projects/agent-kit/assets/checks/flow-verdict.mjs`, `projects/agent-kit/assets/checks/task-flow-script.mjs`, `projects/agent-kit/assets/checks/work-steps-lib.mjs`, `projects/agent-kit/assets/checks/flow-step.mjs` |
| Tests (правится)  | `projects/agent-kit/tests/turn-exit-guard.test.sh`, `projects/agent-kit/tests/flow-stage.test.sh`, `projects/agent-kit/tests/decide-binary.test.sh` |

## What counts as done

- Днём после одобрения плана вердикт хода при дважды отказанном шаге и при простое называет `fork.mjs` с вопросом о шаге и вариантом «отложить шаг N.M», а фразы «The one move is the owner's menu:» в нём нет; до плана и ночью текст прежний.
- Выход из хода с таким текстом не ставит `menu_due=yes`, и отказ не зовёт владельца.
- `step N.M` при красной проверке и строке решателя, откладывающей этот шаг, пишет отметку с `deferred` и ставит шагу `[x]`; строка без номера шага или с чужим номером шаг не закрывает.
- Статья спеки решателя, сценарии SC-AK-2746…SC-AK-2748 и привязка стоят; `node tools/check-specs.mjs` и `pnpm run agent-kit:check` зелёные.

## Stages

### 1. Вердикт хода после плана называет решатель

- **Steps:**
    1. Вердикт хода днём после одобрения плана называет решатель вместо меню владельцу
       Check: `set -o pipefail; grep -q 'SC-AK-2746' projects/agent-kit/tests/turn-exit-guard.test.sh && bash projects/agent-kit/tests/turn-exit-guard.test.sh 2>&1 | tail -1` → /^проверка выхода из хода: \d+ ok, 0 провалов$/
    2. Выход из хода с текстом решателя не зовёт владельца
       Check: `set -o pipefail; grep -q 'SC-AK-2748' projects/agent-kit/tests/decide-binary.test.sh && bash projects/agent-kit/tests/decide-binary.test.sh 2>&1 | tail -1` → /^decide-binary: \d+ ok, 0 провалов$/
- **Readiness sign:** случаи SC-AK-2746 и SC-AK-2748 зелёные, прежние случаи меню до плана и ночью не тронуты.
- **Verified by:** `bash projects/agent-kit/tests/turn-exit-guard.test.sh` — итог без провалов.

### 2. Движок принимает конец шага по строке решателя

- **Steps:**
    1. Команда шага принимает строку решателя, откладывающую шаг
       Check: `set -o pipefail; grep -q 'SC-AK-2747' projects/agent-kit/tests/flow-stage.test.sh && bash projects/agent-kit/tests/flow-stage.test.sh 2>&1 | tail -1` → /^the stage measured by one call: \d+ ok, 0 провалов$/
- **Readiness sign:** шаг с красной проверкой и строкой решателя отмечен движком, шаг с чужой строкой остаётся открытым.
- **Verified by:** `bash projects/agent-kit/tests/flow-stage.test.sh` — итог без провалов.

### 3. Статья спеки и раскладка пакета

- **Steps:**
    1. Статья, сценарии и привязка застрявшего шага в спеке решателя
       Check: `set -o pipefail; grep -c '^### SC-AK-274[678] ' docs/specs/agent-kit/decision-table/fork/scenarios.md` → = 3
    2. Спеки сходятся с кодом
       Check: `node tools/check-specs.mjs` → exit 0
    3. Разложенное сходится с пакетом после раскладки
       Check: `set -o pipefail; pnpm run -s agent-kit:check 2>&1 | tail -1` → /^sync --check: разложенное сходится с пакетом v\d+\.\d+\.\d+$/
- **Readiness sign:** статья, три сценария и привязка стоят, проверки спек и раскладки зелёные.
- **Verified by:** `node tools/check-specs.mjs` — код выхода 0.

## What this work does not do

- Замену проверки шага после плана строкой решателя — RT-4189.
- Окна разрешения после плана — RT-4190; отказы мимо таблицы решений — RT-4191.
- Отсрочку задачи решателем: «отложено» задачи в плане эпика остаётся словом владельца.
