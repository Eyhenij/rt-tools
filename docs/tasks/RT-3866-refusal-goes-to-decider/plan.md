# Plan

**Task:** RT-3866 · **Branch:** RT-3866-refusal-goes-to-decider
**Spec:** `docs/specs/agent-kit/decision-table/fork/spec.md`
**Behaviour:** changes
**Cause:** после одобрения плана отказ проверки, дважды отказанный шаг, простой и замена проверки шага по-прежнему ведут к владельцу: хвост отказа велит «принести владельцу цену обхода и ждать его слова», вердикт хода даёт меню владельцу, замену проверки пускает только окно — `docs/plans/agent-decides-alone.md`, точка B RT-3866; слово владельца «После планирования агент не должен никак тревожить человека или что-то у него уточнять»

## Points

- **A:** днём после одобрения плана 619 строк таблицы решений с общим хвостом и 67 строк с хвостом в тексте
  велят ждать слова владельца; 14 строк `ask` открывают окно разрешения; вердикт хода после дважды
  отказанного шага и простоя даёт меню «отложить RT-N / подскажу путь»; замену проверки шага решает окно
  владельца. После слияния главной проверка вопросов после плана пропускает окно: команда `ask-call`
  выпала из движка, сценарии `after-plan-ask-guard` — 6 ok, 12 провалов.
- **This task reaches:** после одобрения плана днём ни один отказ проверки не зовёт владельца: хвост отказа и
  вердикт хода называют решатель `fork.mjs` с готовым вызовом, окно разрешения становится отказом с тем же
  вызовом, замену проверки шага закрывает строка решателя. До плана и ночью всё как было.
- **Sign:** `bash projects/agent-kit/tests/after-plan-refusal.test.sh` — случаи SC-AK-90010…SC-AK-90015
  зелёные; их видит ревью и набор перед отправкой.
- **Milestone G of the epic:** выпуск `@rt-tools/agent-kit` с задачами эпика, и задача после выпуска проходит
  от одобрения плана до PR без единого окна владельцу.
- **Metric:** окна и зовы владельца после одобрения плана на задачу, вниз; база — 3 на задачу (RT-3828,
  RT-3858, 02.12).

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | `projects/agent-kit/assets/hooks/after-plan-call.sh:rt_after_plan` — отвечает, одобрен ли план ветки днём, по команде движка `ask-call`. `projects/agent-kit/assets/hooks/deny-tail.sh:rt_after_plan_text` — переписывает текст отказа после плана: зов владельца заменяется вызовом решателя, вопрос окна — отказом с вызовом. `projects/agent-kit/assets/hooks/decide.sh:rt_decide` — зовёт оба там, где отказ уходит наружу, на пути бинарника и node. `projects/agent-kit/assets/checks/flow-verdict.mjs:holdReason` — после плана ход решателя вместо меню владельцу. `projects/agent-kit/assets/checks/plan-revised.mjs:ownerRevisions` — строка замены с меткой `(fork.mjs)` после одобрения плана не считается словом владельца |
| Dependencies | `decide.sh` подключает `after-plan-call.sh` и `deny-tail.sh`; `after-plan-call.sh` зовёт движок `task-flow-script.mjs`; `task-flow-script.mjs` передаёт признак в `flow-verdict.mjs` и `flow-guard.mjs` аргументом; `flow-verdict.mjs` и `plan-revised.mjs` не читают ни диск, ни git |
| Coupling | `projects/agent-kit/assets/hooks/after-plan-call.sh` outgoing 0 → 1; `projects/agent-kit/assets/hooks/deny-tail.sh` outgoing 0 → 0; `projects/agent-kit/assets/hooks/decide.sh` outgoing 6 → 7; `projects/agent-kit/assets/checks/flow-verdict.mjs` outgoing 3 → 3; `projects/agent-kit/assets/checks/plan-revised.mjs` outgoing 1 → 1; `projects/agent-kit/assets/checks/flow-guard.mjs` outgoing 5 → 5; `projects/agent-kit/assets/checks/task-flow-script.mjs` outgoing 18 → 18; `projects/agent-kit/tests/metric-events.test.sh` outgoing 2 → 2; `projects/agent-kit/tests/after-plan-refusal.test.sh` outgoing 0 → 2; cycles none; imports past the entry none |
| Patterns | Decorator — `projects/agent-kit/assets/hooks/deny-tail.sh:rt_after_plan_text`; один текст отказа после плана для 708 строк таблицы, бинарника и node без правки строк и бинарника; dropped: новое поле в каждой строке таблицы и правка решателя на Rust. Strategy — `projects/agent-kit/assets/checks/flow-verdict.mjs:holdReason`; ход после плана выбирается рядом с ночным по признаку; dropped: третья ветка меню внутри текста |
| Terms | новых слов нет: решатель, развилка и признак «план одобрен» стоят в спеке `fork` |
| Input | отказ проверки (строка с общим хвостом, строка с хвостом в тексте), окно разрешения `ask`, дважды отказанный шаг, простой, строка замены проверки шага; каждое — днём после плана, до плана и ночью; сломанный движок пропускает прежний текст. new: SC-AK-90010…SC-AK-90015; `projects/agent-kit/tests/after-plan-refusal.test.sh` |
| Bounds | таблица решений и бинарник не меняются; ночные слова и ночной хвост не меняются; до одобрения плана тексты отказов прежние; необратимое решатель по-прежнему откладывает |
| Priority | надёжность над скоростью: признак спрашивается у движка только на пути отказа, а сломанный или медленный движок оставляет прежний текст |
| Budget | `projects/agent-kit/assets/hooks/deny-tail.sh` up to 150 lines; `projects/agent-kit/assets/hooks/decide.sh` up to 245 lines; `projects/agent-kit/assets/checks/flow-verdict.mjs` up to 345 lines; `projects/agent-kit/assets/checks/plan-revised.mjs` up to 90 lines; `projects/agent-kit/assets/checks/flow-guard.mjs` up to 440 lines; `projects/agent-kit/assets/checks/task-flow-script.mjs` up to 500 lines; new code files: 1 — `after-plan-call.sh`; new dependencies: 0 |

## Task footprint

| What | Where |
| --- | --- |
| Specs (правится) | `docs/specs/agent-kit/decision-table/fork/spec.md`, `docs/specs/agent-kit/decision-table/fork/scenarios.md`, `docs/specs/agent-kit/decision-table/fork/implementation.md` |
| Laws | `docs/constitution/work-conduct.md`, `docs/constitution/autonomous-work.md` |
| Rules | `.claude/skills/task-flow-owner/`, `.claude/skills/task-delivery-loop/` |
| Code (правится) | `projects/agent-kit/assets/hooks/after-plan-call.sh`, `projects/agent-kit/assets/hooks/deny-tail.sh`, `projects/agent-kit/assets/hooks/decide.sh`, `projects/agent-kit/assets/checks/flow-verdict.mjs`, `projects/agent-kit/assets/checks/plan-revised.mjs`, `projects/agent-kit/assets/checks/flow-guard.mjs`, `projects/agent-kit/assets/checks/task-flow-script.mjs`, `projects/agent-kit/CHANGELOG.md`, `projects/agent-kit/tests/metric-events.test.sh`, `projects/agent-kit/tests/after-plan-refusal.test.sh` |

## What counts as done

- Строки эпика, выпавшие при слиянии главной, на месте: команда `ask-call`, заметки решателя, счёт проверок.
- Днём после одобрения плана текст любого отказа проверки называет решатель и не зовёт владельца.
- Днём после одобрения плана окно разрешения отказано с готовым вызовом решателя.
- Вердикт хода после плана даёт ход решателя, а не меню владельцу.
- Строка замены проверки шага с меткой `(fork.mjs)` после плана проходит без окна.
- До плана и ночью тексты прежние; сломанный движок оставляет прежний текст.

## Stages

### 1. Строки эпика после слияния главной

- **Steps:**
    1. Команда ask-call вернулась в движок
       Check: `bash projects/agent-kit/tests/after-plan-ask-guard.test.sh` → /^after-plan-ask-guard: \d+ ok, 0 провалов$/
    2. Заметки решателя стоят под Unreleased
       Check: `head -1 projects/agent-kit/CHANGELOG.md` → `## [Unreleased]`
    3. Счёт проверок с правилом включает after-plan-ask-guard
       Check: `set -o pipefail; grep -c 'after-plan-ask-guard' projects/agent-kit/tests/metric-events.test.sh` → >= 1
    4. Привязки спеки сходятся с кодом
       Check: `node tools/check-specs.mjs` → exit 0
    5. Просроченные записи архива убраны
       Check: `node tools/check-archive-age.mjs` → exit 0
- **Readiness sign:** набор перед отправкой больше не красный из-за слияния.
- **Verified by:** `node tools/check-specs.mjs` — выход 0.

### 2. Статьи и сценарии спеки

- **Steps:**
    1. Статья о тексте отказа после плана
       Check: `set -o pipefail; grep -c 'After the plan of the branch is approved, a refusal of a check' docs/specs/agent-kit/decision-table/fork/spec.md` → >= 1
    2. Сценарии SC-AK-90010…SC-AK-90015
       Check: `set -o pipefail; grep -c '^### SC-AK-9001[0-5]' docs/specs/agent-kit/decision-table/fork/scenarios.md` → = 6
- **Readiness sign:** спека называет каждое правило задачи, у каждого есть сценарий.
- **Verified by:** `node tools/check-specs.mjs` — выход 0.

### 3. Текст отказа и окно разрешения после плана

- **Steps:**
    1. Признак «план одобрен днём» для проверок
       Check: `set -o pipefail; grep -c 'rt_after_plan()' projects/agent-kit/assets/hooks/after-plan-call.sh` → >= 1
    2. Текст отказа после плана называет решатель
       Check: `set -o pipefail; grep -c 'rt_after_plan_text()' projects/agent-kit/assets/hooks/deny-tail.sh` → >= 1
    3. Проверки отдают текст после плана на обоих путях
       Check: `set -o pipefail; grep -c 'rt_after_plan_text' projects/agent-kit/assets/hooks/decide.sh` → >= 2
- **Readiness sign:** отказ и окно разрешения после плана днём называют решатель.
- **Verified by:** `bash projects/agent-kit/tests/after-plan-refusal.test.sh` — последняя строка `after-plan-refusal: N ok, 0 провалов`.

### 4. Вердикт хода и замена проверки шага после плана

- **Steps:**
    1. Вердикт хода после плана даёт ход решателя
       Check: `set -o pipefail; grep -c 'afterPlan' projects/agent-kit/assets/checks/flow-verdict.mjs` → >= 1
    2. Замена проверки шага строкой решателя проходит
       Check: `set -o pipefail; grep -c 'fork.mjs' projects/agent-kit/assets/checks/plan-revised.mjs` → >= 1
    3. Случаи задачи зелёные
       Check: `bash projects/agent-kit/tests/after-plan-refusal.test.sh` → /^after-plan-refusal: \d+ ok, 0 провалов$/
- **Readiness sign:** случаи SC-AK-90010…SC-AK-90015 проходят.
- **Verified by:** `bash projects/agent-kit/tests/after-plan-refusal.test.sh` — последняя строка `after-plan-refusal: N ok, 0 провалов`.

### 5. Раскладка пакета

- **Steps:**
    1. Разложенные копии сходятся с источником
       Check: `pnpm run agent-kit:check` → exit 0
- **Readiness sign:** раскладка зелёная, копии дерева равны пакету.
- **Verified by:** `pnpm run agent-kit:check` — выход 0.

## What this work does not do

- Не правит 67 строк с хвостом в тексте поштучно: их текст переписывает тот же слой после плана.
- Не меняет решатель на Rust и таблицу решений: перенос — дни 32–35 серии движка.
- Не трогает окно одобрения плана задачи: это RT-3863 и решение владельца о процессе.
- Не переводит правила дерева: это RT-3868.
