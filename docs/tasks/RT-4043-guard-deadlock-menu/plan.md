# План

**Task:** RT-4043 · **Branch:** RT-4043-guard-deadlock-menu
**Behaviour:** unchanged — задача правит охранник пакета правил и текст эпика, приложения не трогаются
**Причина:** `plan-commands.mjs:planAsk` судит чтение плана ролями на любом окне ветки задачи, и меню,
которого требует `turn-exit-guard`, отказывается вместе с вопросами о плане — #4043

## Точки

- **A:** на ветке задачи с непрочитанным планом `plan-ask-guard` отказывает любому окну вопроса, меню
  «отложить RT-N» / «подскажу путь» тоже; `turn-exit-guard` при застрявшем шаге пускает конец хода
  только с этим меню. 08.12 окно вопроса отказано 12 раз за сессию, вопросы ушли в текст ответа.
- **Эта задача доводит до:** меню застрявшего шага проходит `plan-ask-guard` при непрочитанном
  плане; окно с другими вариантами или с ключом другой задачи по-прежнему отказывается.
- **Признак:** `VERBOSE=1 bash projects/agent-kit/tests/plan-proof.test.sh` — три строки
  `ok   SC-AK-2461`, итог `гейт плана: 111 ok, 0 провалов`.
- **Веха G эпика:** «отчёт показывает итог эпика в деньгах и в сообщениях владельца» — тупик охранников
  плодил повторные сообщения владельца на задачу.
- **Метрика:** окна вопроса с меню застрявшего шага, отказанные `plan-ask-guard`: 12 за сессию 08.12
  → 0; ограничитель — окно о плане и вопрос с другими вариантами до чтения плана отказываются, как
  раньше.

## Решение

| Часть | Что выбрано |
| --- | --- |
| Модули | `projects/agent-kit/assets/checks/plan-proof.mjs:stuckMenu` — говорит, стоит ли окно ровно в форме меню застрявшего шага: один вопрос без множественного выбора, варианты — ровно названные. `projects/agent-kit/assets/checks/plan-commands.mjs:planAsk` — пропускает такое окно до проверки чтения. `projects/agent-kit/assets/checks/task-flow-script.mjs` — кладёт в контекст `plan-ask-call` варианты меню `menuOptions(model.words, key)` |
| Зависимости | `task-flow-script.mjs` берёт `menuOptions` из `flow-verdict.mjs`, который он уже импортирует; `plan-commands.mjs` берёт `stuckMenu` из `plan-proof.mjs`, который он уже импортирует; `plan-commands.mjs` не импортирует `flow-verdict.mjs` |
| Зацепление | `projects/agent-kit/assets/checks/plan-commands.mjs` исходящие 6 → 6; `projects/agent-kit/assets/checks/task-flow-script.mjs` исходящие 16 → 16; `projects/agent-kit/assets/checks/plan-proof.mjs` исходящие 0 → 0; `projects/agent-kit/tests/plan-proof.test.sh` исходящие 1 → 1 |
| Паттерны | паттерна нет: одна функция формы окна рядом с `planWindow` и одна ветка в вердикте |
| Термины | «меню застрявшего шага» — окно, которого требует `turn-exit-guard`; новых слов в глоссарий нет |
| Данные | вход хука `AskUserQuestion` от хоста: меню с вариантами ключа ветки — проход; меню с третьим вариантом — отказ; меню с ключом другой задачи — отказ. new: SC-AK-2461; `projects/agent-kit/tests/plan-proof.test.sh` |
| Границы | окно о плане, выход из режима плана, отказ при плане вне коммита и правке после коммита не меняются; варианты меню берутся из `words.menu` модели хода, как в отказе `turn-exit-guard` |
| Приоритет | надёжность над простотой: пропускается только точная форма меню, любое отличие отказывается |
| Бюджет | `projects/agent-kit/assets/checks/plan-proof.mjs` плюс 12; `projects/agent-kit/assets/checks/plan-commands.mjs` плюс 3; `projects/agent-kit/assets/checks/task-flow-script.mjs` плюс 2; новых файлов кода: 0; новых зависимостей: 0 |

## След задачи

| Что | Где |
| --- | --- |
| Specs (правится) | `docs/specs/agent-kit/turn-guards/plan-read/` |
| Code (правится) | `projects/agent-kit/assets/checks/plan-proof.mjs` |
| Code (правится) | `projects/agent-kit/assets/checks/plan-commands.mjs` |
| Code (правится) | `projects/agent-kit/assets/checks/task-flow-script.mjs` |
| Code (правится) | `projects/agent-kit/tests/plan-proof.test.sh` |
| Docs (правится) | `docs/plans/session-cost.md` |
| Docs (правится) | `docs/plans/session-cost-findings.md` |
| Rules | `.claude/skills/task-flow-plan/` |

## Что считается сделанным

- Сценарий SC-AK-2461 описан в спеке `plan-read` и зелёный в `plan-proof.test.sh`.
- Раскладка в `tools/` совпадает с источником: `pnpm run agent-kit:check` зелёный.
- План эпика: RT-4019 «выброшено», RT-4043 в составе; находки ревью правил RT-4018 в файле находок.

## Этапы

### 1. Меню проходит охранник

- **Steps:**
    1. Утверждение и сценарий SC-AK-2461 в спеке plan-read
       Check: `set -o pipefail; cat docs/specs/agent-kit/turn-guards/plan-read/scenarios.md docs/specs/agent-kit/turn-guards/plan-read/implementation.md | grep -c 'SC-AK-2461'` → = 2
    2. Три проверки SC-AK-2461 в наборе гейта плана
       Check: `grep -c 'SC-AK-2461' projects/agent-kit/tests/plan-proof.test.sh` → >= 4
    3. Форма меню в вердикте окна и раскладка
       Check: `set -o pipefail; grep -l 'stuckMenu' tools/plan-proof.mjs tools/plan-commands.mjs | wc -l | tr -d ' '` → = 2
    4. Набор гейта плана зелёный
       Check: `bash projects/agent-kit/tests/plan-proof.test.sh` → `гейт плана: 111 ok, 0 провалов`
- **Readiness sign:** меню застрявшего шага проходит, окно с другими вариантами отказывается.
- **Verified by:** `pnpm run agent-kit:check` — код 0.

### 2. План эпика

- **Steps:**
    1. RT-4019 выброшена, RT-4043 в составе эпика
       Check: `grep -c 'RT-4019.*выброшено\|RT-4043.*в работе' docs/plans/session-cost.md` → = 2
    2. Находки ревью правил RT-4018 в файле находок
       Check: `grep -c '^## RT-4018' docs/plans/session-cost-findings.md` → = 1
- **Readiness sign:** план эпика называет каждую задачу с её состоянием.
- **Verified by:** `node tools/check-doc-paths.mjs` — код 0.

## Чего работа не делает

- Требование измерять достижимую долю до плана задачи по деньгам — предложение из разбора инцидента
  08.12, ушло в приёмник.
- Таблица эпика (`epic-table.mjs`) считает задачу, закрытую как ненужную, влитой — отдельная задача.
