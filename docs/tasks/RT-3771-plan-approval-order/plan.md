# План

**Task:** RT-3771 · **Branch:** RT-3771-plan-approval-order
**Spec:** `docs/specs/agent-kit/turn-guards/flow-script/spec.md`
**Behaviour:** changes

## Точки

- **A:** две части пакета по-разному читают строку договорённости. Хук `facts-flow.sh` читает только plan.md
  и принимает `**Драфт:**`, `**Спек:**`, `**Поведение:** не меняется`, но не `**Описание фичи:**`. Измеритель
  выхода 3 читает plan.md и grill.md, принимает `**Описание фичи:**`, но не русские формы хука, и требует
  пробелы, которых хук не требует. `plan-red` ставит отметку одобрения, не спросив строку, и коммит плана
  запирает задачу без законного хода. Судья вопросов меряет «роли вызваны после записи плана» часами записи
  и сравнивает местное время с UTC.
- **Эта задача доводит до:** хук и измеритель выхода 3 читают один набор форм; `plan-red` пишет отметку,
  только когда строку договорённости читают оба — в plan.md коммита плана, с путём, который есть в дереве
  или в истории; запись plan.md без такой строки отказывается сразу. Судья находит запись плана и вызовы
  ролей по номерам строк записи разговора и не сравнивает часы.
- **Признак:** сценарии SC-AK-2032 и SC-AK-2033 зелёные в наборах `task-flow-script-steps.test.sh`,
  `task-flow-draft-guard.test.sh` и `turn-replay.test.sh`; `judge-replay.mjs --key ask --only 2033` даёт
  «2 of 2 match». Живой признак — одобрение плана RT-3772, ветка которой отводится после слияния RT-3771,
  проходит у разложенного судьи с первого вопроса.
- **Веха G эпика:** обе правки эпика RT-3754 влиты в main и выпущены новой версией `@rt-tools/agent-kit`; в
  выпущенном `hooks/ask-judge.md` стоит «Clock times are never compared».
- **Metric:** нет: ложный отказ судьи на одобрении плана и тупик плана с нечитаемой строкой договорённости.

## Решение

| Part | What is chosen |
| --- | --- |
| Modules | `projects/agent-kit/assets/task-flow/measure/text.mjs:agreementLines` — читает строки договорённости; принимает и русские формы хука, пробелы не обязательны, как у хука. `projects/agent-kit/assets/hooks/facts-flow.sh:rt_fact_agreement` — факт договорённости хука; принимает и `**Описание фичи:**` с путём или «не нужно — причина». `projects/agent-kit/assets/checks/flow-plan.mjs:runPlanRed` — пишет отметку одобрения; перед красным прогоном спрашивает строку в plan.md коммита плана и наличие её пути. `projects/agent-kit/assets/checks/flow-plan.mjs:writtenPlanProblem` — отказ записи плана; тот же вопрос по записываемому тексту. `projects/agent-kit/assets/hooks/ask-judge.md` — пункт об одобрении плана меряет «после» номером строки |
| Dependencies | `flow-plan.mjs` берёт `agreementLines` поиском пути, как берёт `task-flow/source/owner.mjs`; измерители движка не импортируют проверки; хук остаётся оболочкой и не зовёт движок |
| Coupling | `projects/agent-kit/assets/checks/flow-plan.mjs` исходящие 6 → 6: путь к `text.mjs` собирается из частей, как путь к `owner.mjs`; `projects/agent-kit/assets/task-flow/measure/text.mjs` исходящие без новых связей; циклов нет; импортов мимо входа нет |
| Patterns | Information Expert — `projects/agent-kit/assets/task-flow/measure/text.mjs:agreementLines`: формы строки держит измеритель выхода 3, `plan-red` и запись плана спрашивают его; dropped: вторая копия форм в `flow-plan.mjs`; dropped: проверка всех выходов 1–4 — она добавила бы отказы при молчащем хостинге. Хук оболочки держит свои выражения: сверка двух чтений идёт случаями SC-AK-2032 на одних строках |
| Terms | строка договорённости — строка шапки plan.md, которую читают выход 3 и хук: путь или причина, по которой договорённости нет; новых слов нет |
| Input | plan.md коммита плана: `**Spec:**`, `**Спек:**`, `**Draft:**`, `**Драфт:**`, `**Описание фичи:**` с путём, который есть в дереве или в истории, — отметка пишется; `**Behaviour:** unchanged — причина` и `**Поведение:** не меняется — причина` — пишется; путь, которого нет, строка только в grill.md, шапка без строки, строка, исправленная в дереве после коммита плана, — отказ с читаемыми формами и порядком исправления. Запись plan.md без строки — отказ; шаблон, заполняемый правками, не судится. Хук на тех же строках даёт `named` или `waived`, без строки — `unnamed`. Три прежних различия решены так: `plan-red` сверяет тот путь, который берёт хук, — первую строку черновика, без неё строку описания; черновик `proposed/`, уже влитый в описание домена, оба засчитывают по истории; причину хук принимает, как измеритель, — не короче трёх знаков и не заготовку в угловых скобках. SC-AK-2032, `projects/agent-kit/tests/task-flow-script-steps.test.sh`, `projects/agent-kit/tests/task-flow-draft-guard.test.sh`. Записанный ход судье: запись плана командой Write с часами в местном поясе и вызовы ролей ниже неё с часами UTC — пропуск; вызовы ролей, называющие другую задачу, — задержка. SC-AK-2033, `projects/agent-kit/tests/turn-replay.test.sh` |
| Bounds | одобрение плана остаётся условием выхода 5; прежние формы строки читаются как раньше; отметка, уже записанная плану, не пересматривается; команды переписать одобренный план нет; вызов роли засчитывается, только если называет этот план, его задачу или ветку; `plan-red` не спрашивает хостинг |
| Priority | надёжность над простотой: отказ до отметки дешевле тупика замороженного плана |
| Budget | `projects/agent-kit/assets/checks/flow-plan.mjs` плюс 30; `projects/agent-kit/assets/task-flow/measure/text.mjs` плюс 2; `projects/agent-kit/assets/hooks/facts-flow.sh` плюс 6; `projects/agent-kit/assets/hooks/ask-judge.md` плюс 6; new code files: 0; new dependencies: 0 |

## След задачи

| What                    | Where                                                                 |
| ----------------------- | --------------------------------------------------------------------- |
| Specs (правится)        | `docs/specs/agent-kit/turn-guards/flow-script/spec.md`, `docs/specs/agent-kit/turn-guards/flow-script/scenarios.md`, `docs/specs/agent-kit/turn-guards/flow-script/implementation.md`, `docs/specs/agent-kit/turn-guards/spec.md`, `docs/specs/agent-kit/turn-guards/scenarios.md`, `docs/specs/agent-kit/turn-guards/implementation.md` |
| Plans (правится)        | `docs/plans/intake-plan-approval.md`                                  |
| Laws                    | `docs/constitution/work-conduct.md`                                   |
| Rules                   | `.claude/skills/task-flow-plan/`, `.claude/skills/cargo-triage-validate/` |
| Code (правится)         | `projects/agent-kit/assets/checks/flow-plan.mjs`, `projects/agent-kit/assets/task-flow/measure/text.mjs`, `projects/agent-kit/assets/hooks/facts-flow.sh`, `projects/agent-kit/assets/hooks/ask-judge.md` |
| Tests (правится)        | `projects/agent-kit/tests/task-flow-script-steps.test.sh`, `projects/agent-kit/tests/task-flow-draft-guard.test.sh`, `projects/agent-kit/tests/turn-replay.test.sh`, `projects/agent-kit/tests/turn-replay.expected.json`, `projects/agent-kit/tests/fixtures/turn-replay/` |

## Что считается сделанным

- Хук и выход 3 на одних строках шапки дают одно решение: форма читается обоими или ни одним.
- `plan-red` без строки в plan.md коммита плана, со строкой только в grill.md или с путём, которого нет ни в
  дереве, ни в истории, отвечает кодом 1 без отметки, называет читаемые формы и порядок: исправление идёт в
  коммит плана, после него роли читают план и владелец одобряет заново.
- `plan-red` со строкой, которую читают оба, пишет отметку, как раньше.
- Запись plan.md без строки договорённости отказывается и называет читаемые формы.
- Текст судьи меряет «после записи плана» номером строки последнего вызова, записавшего plan.md ветки
  (Write, Edit или команда оболочки), запрещает сравнивать часы и без записи плана в разговоре засчитывает
  вызов роли, называющий план, задачу или ветку.
- Модель судьи на двух записанных ходах SC-AK-2033 даёт ожидаемые вердикты.
- План эпика называет порядок: ветка RT-3772 отводится после слияния RT-3771; веха G называет текст судьи.
- Наборы зелёные; разложенные копии совпадают с пакетом.

## Этапы

### 1. Одна форма строки договорённости, plan-red её спрашивает

- **Steps:**
    1. Описать правило и сценарий SC-AK-2032 в описании движка
       Check: `set -o pipefail; grep -c 'SC-AK-2032' docs/specs/agent-kit/turn-guards/flow-script/scenarios.md docs/specs/agent-kit/turn-guards/flow-script/implementation.md | grep -c ':[1-9]'` → = 2
    2. Записать случаи SC-AK-2032 в наборы движка и хука
       Check: `set -o pipefail; cat projects/agent-kit/tests/task-flow-script-steps.test.sh projects/agent-kit/tests/task-flow-draft-guard.test.sh | grep -c 'SC-AK-2032'` → >= 7
    3. Научить хук, выход 3, plan-red и запись плана одной форме строки договорённости
       Check: `set -o pipefail; for s in task-flow-script-steps task-flow-draft-guard; do VERBOSE=1 bash projects/agent-kit/tests/$s.test.sh 2>&1; done | grep -c '^  ok .*SC-AK-2032'` → >= 7
- **Readiness sign:** оба чтения совпадают на всех формах, отказы `plan-red` и записи плана и отметка со
  строкой — все случаи зелёные.
- **Verified by:** `bash projects/agent-kit/tests/task-flow-script-steps.test.sh` — последняя строка «… ok, 0 провалов».

### 2. Судья мерит «после записи плана» порядком строк

- **Steps:**
    1. Описать правило и сценарий SC-AK-2033 в описании хуков хода
       Check: `set -o pipefail; grep -c 'SC-AK-2033' docs/specs/agent-kit/turn-guards/scenarios.md docs/specs/agent-kit/turn-guards/implementation.md | grep -c ':[1-9]'` → = 2
    2. Переписать пункт об одобрении плана в тексте судьи
       Check: `grep -c 'Clock times are never compared' projects/agent-kit/assets/hooks/ask-judge.md` → = 1
    3. Записать два хода SC-AK-2033 и проверку текста в набор записанных ходов
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/turn-replay.test.sh 2>&1 | grep -c '^  ok .*SC-AK-2033'` → >= 2
    4. Прогнать модель судьи на ходах SC-AK-2033
       Check: `node projects/agent-kit/tests/judge-replay.mjs --key ask --only 2033` → `judge replay: 2 of 2 match`
- **Readiness sign:** текст судьи меряет «после» номером строки, модель на обоих ходах отвечает ожидаемо.
- **Verified by:** `bash projects/agent-kit/tests/turn-replay.test.sh` — последняя строка «… ok, 0 провалов».

### 3. Разложенные копии и план эпика

- **Steps:**
    1. Разложить пакет в дерево
       Check: `grep -c 'Clock times are never compared' .claude/hooks/ask-judge.md` → = 1
    2. Записать в план эпика порядок веток и признак вехи
       Check: `grep -c 'Clock times are never compared\|после слияния RT-3771' docs/plans/intake-plan-approval.md` → = 2
- **Readiness sign:** разложенные хуки совпадают с пакетом, план эпика называет порядок и признак.
- **Verified by:** `pnpm run agent-kit:check` — код 0.

## Чего эта работа не делает

- Не убирает одобрение плана из выхода 5 и не даёт переписать одобренный план: когда оба чтения совпадают и
  `plan-red` спрашивает строку до отметки, тупик, ради которого запись просила такую команду, не возникает.
- Не правит ключ задачи в меню и в мере эпика — это задача RT-3772.
- Не учит `judge-replay.mjs` прогонять судью вопросов с инструментами: живой признак даёт одобрение плана RT-3772.
