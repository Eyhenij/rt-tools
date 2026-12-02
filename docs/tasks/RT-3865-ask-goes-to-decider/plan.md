# Plan

**Task:** RT-3865 · **Branch:** RT-3865-ask-goes-to-decider
**Spec:** `docs/specs/agent-kit/decision-table/fork/spec.md`
**Behaviour:** changes

## Points

- **A:** после одобрения плана агент днём свободно открывает окно вопроса владельцу: судья вопросов такое окно
  пропускает, запрет есть только ночью.
- **This task reaches:** днём, когда план ветки одобрен, окно вопроса владельцу отказано проверкой, и отказ
  называет решатель `fork.mjs`: агент закрывает развилку им и идёт дальше. До одобрения плана окно проходит.
- **Sign:** `bash projects/agent-kit/tests/after-plan-ask-guard.test.sh` — случаи SC-AK-2115, SC-AK-2116 проходят.
- **Milestone G of the epic:** выпуск пакета, и задача после выпуска проходит от одобрения плана до PR без окна
  владельцу. Эта задача закрывает окно вопроса после плана.
- **Metric:** окна владельцу после одобрения плана, вниз; база — 3 на задачу (02.12, RT-3828, RT-3858), цель — 0.

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | `projects/agent-kit/assets/checks/task-flow-script.mjs:runAskCall` — по входу хука отвечает, одобрен ли план ветки (выход «план одобрен» измерен) и не ночь ли: `{ refuse }`. `projects/agent-kit/assets/hooks/after-plan-ask-guard.sh` — проверка окна вопроса: зовёт `ask-call`, при отказе берёт текст из таблицы решений (`ask_after_plan`) и кладёт в отказ готовую команду `fork.mjs` на каждый вопрос окна — вопрос и варианты подставлены, признак и цена оставлены исполнителю; отказ говорит: отложенную или отказанную решателем развилку записать строкой в ход работы и продолжать без неё, вопроса текстом в чате не задавать. `.claude/skills/task-delivery-loop/SKILL.md` — строка «a product choice goes to the owner by menu first» переписана: после плана выбор по находке закрывает решатель. |
| Dependencies | Хук идёт через `hooks/decide.sh` и `hooks/hook-input.sh`, как ночная проверка; движок — через свои читатели. Новых направлений нет. |
| Coupling | `projects/agent-kit/assets/checks/task-flow-script.mjs` исходящие 13 → 13; cycles none |
| Patterns | паттерна нет: проверка повторяет устройство ночной проверки вопросов; отвергнуто — дописать день в ночную проверку, у них разные условия и тексты. |
| Terms | Новых слов нет: «план одобрен» — выход движка, «решатель развилок» — из RT-3864. |
| Input | Вход хука `AskUserQuestion` с `transcript_path` и `cwd`: ветка задачи с одобренным планом днём (отказ, текст несёт команду `fork.mjs` с вопросом и вариантами окна и велит при отсрочке продолжать без развилки); ветка без отметки одобрения (проходит); ночь (судит ночная проверка, эта проходит); ветка без номера задачи (проходит). SC-AK-2115, SC-AK-2116, `projects/agent-kit/tests/after-plan-ask-guard.test.sh`. |
| Bounds | Окно до одобрения плана проходит. Ночная проверка не меняется. Сломанный движок пропускает окно (FAIL-OPEN). Таблица решений получает строку новой проверки с пробой. |
| Priority | Надёжность важнее полноты: ложный отказ запирает разговор, поэтому любая неуверенность движка — пропуск. |
| Budget | `projects/agent-kit/assets/checks/task-flow-script.mjs` plus 15; `projects/agent-kit/assets/hooks/after-plan-ask-guard.sh` до 60; новых файлов кода: 1; новых зависимостей: 0. |

## Task footprint

| What | Where |
| --- | --- |
| Specs (правится) | `docs/specs/agent-kit/decision-table/fork/`, `docs/specs/agent-kit/decision-table/scenarios.md` |
| Laid-out hook (правится) | `.claude/hooks/` |
| Code (правится) | `projects/agent-kit/assets/checks/task-flow-script.mjs`, `projects/agent-kit/assets/hooks/after-plan-ask-guard.sh` |
| Decision table (правится) | `projects/agent-kit/assets/checks/decision-table.json` |
| Tests (правится) | `projects/agent-kit/tests/after-plan-ask-guard.test.sh` |
| Tree rule (правится) | `.claude/skills/task-delivery-loop/SKILL.md` |
| Release note (правится) | `projects/agent-kit/CHANGELOG.md` |
| Laid-out copies (правится) | `tools/` |

## What counts as done

- Днём после одобрения плана окно вопроса владельцу отказано, отказ называет решатель.
- До одобрения плана и ночью эта проверка окно не держит.

## Stages

### 1. Описание и сценарии

- **Steps:**
    1. Статья и сценарии SC-AK-2115, SC-AK-2116
       Check: `grep -c 'SC-AK-211[56]' docs/specs/agent-kit/decision-table/fork/scenarios.md` → >= 2
- **Readiness sign:** описание называет запрет окна после плана.
- **Verified by:** `node tools/check-specs.mjs` — без расхождений.

### 2. Проверка

- **Steps:**
    1. Ответ движка «план одобрен»
       Check: `grep -c 'runAskCall' projects/agent-kit/assets/checks/task-flow-script.mjs` → >= 2
    2. Хук и строка таблицы
       Check: `grep -c 'after-plan-ask-guard' projects/agent-kit/assets/checks/decision-table.json` → >= 1
    3. Правило дерева о находках ревью
       Check: `grep -q 'by menu first' .claude/skills/task-delivery-loop/SKILL.md` → exit 1
    4. Случаи набора
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/after-plan-ask-guard.test.sh 2>&1 | grep -c 'ok .*SC-AK-211[56]'` → >= 3
- **Readiness sign:** отказ после плана и пропуск до него имеют случаи.
- **Verified by:** `bash projects/agent-kit/tests/after-plan-ask-guard.test.sh` — 0 провалов.

### 3. Журнал и раскладка

- **Steps:**
    1. Заметка в журнале пакета
       Check: `grep -c 'after-plan-ask-guard' projects/agent-kit/CHANGELOG.md` → >= 1
    2. Разложить пакет
       Check: `grep -c 'ask-call' .claude/hooks/after-plan-ask-guard.sh` → >= 1
- **Readiness sign:** копии в дереве сходятся с пакетом.
- **Verified by:** `pnpm run -s agent-kit:check` — «сходится».

## What this work does not do

- Не трогает ночь и судью вопросов. Окна, которые зовут правила дерева (слияние, вид перед закрытием), проверка
  после плана тоже отказывает; их тексты, кроме выбора по находкам, переписывает RT-3868.
- Не ловит вопрос текстом в чате: его держит конец хода, а хвосты «ждать слова» в отказах снимает RT-3866.
