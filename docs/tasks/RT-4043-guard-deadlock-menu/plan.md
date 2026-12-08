# План

**Task:** RT-4043 · **Branch:** RT-4043-guard-deadlock-menu
**Behaviour:** unchanged — задача правит охранник пакета правил и текст эпика, приложения не трогаются
**Причина:** `plan-commands.mjs:planAsk` судит план — коммит, правку после коммита, заявления, строку
причины и чтение ролями — на любом окне ветки задачи, и меню, которого требует `turn-exit-guard`,
отказывается вместе с вопросами о плане — #4043

## Точки

- **A:** на ветке задачи с непрочитанным, незакоммиченным или правленным планом `plan-ask-guard`
  отказывает любому окну вопроса, меню «отложить RT-N» / «подскажу путь» тоже; `turn-exit-guard` при
  застрявшем шаге пускает конец хода только с этим меню. 08.12 из 12 отказов окна два были ровно
  этим меню (05:07 и 05:08 на RT-4019), после них вопросы ушли в текст ответа.
- **Эта задача доводит до:** меню застрявшего шага проходит `plan-ask-guard` при любом состоянии плана;
  после голого «подскажу путь» спрашивается то же меню; окно с другими вариантами, с превью, со
  словом одобрения или с ключом другой задачи отказывается, как раньше.
- **Признак:** `VERBOSE=1 bash projects/agent-kit/tests/plan-proof.test.sh` — шесть строк
  `ok   SC-AK-2461`, ни одной строки `FAIL`.
- **Веха G эпика:** «отчёт показывает итог эпика в деньгах и в сообщениях владельца» — связь
  гипотеза: тупик 08.12 перевёл вопросы владельцу в текст ответа, задачу в эпик положил владелец.
- **Метрика:** отказы `plan-ask-guard` окну меню застрявшего шага: 2 за сессию 08.12 → 0, проверяется
  сценарием SC-AK-2461 через хук; ограничитель — окно о плане и вопрос о плане до чтения ролями
  отказываются, как раньше.

## Решение

| Часть | Что выбрано |
| --- | --- |
| Модули | `projects/agent-kit/assets/checks/plan-proof.mjs:stuckMenu` — говорит, стоит ли окно ровно в форме меню застрявшего шага: один вопрос, `multiSelect` не `true`, два варианта ровно названных, без превью, описание пустое или равно варианту, в вопросе и заголовке нет слова одобрения и слова «план». `projects/agent-kit/assets/checks/plan-commands.mjs:planAsk` — пропускает такое окно сразу после проверки пустого входа и выхода из режима плана, до всех отказов ветки. `projects/agent-kit/assets/checks/task-flow-script.mjs` — кладёт в контекст `plan-ask-call` функцию `menu(key) → menuOptions(model.words, key)`; ключ подставляет `planAsk` своим `keyOf`. `projects/agent-kit/assets/checks/flow-verdict.mjs:holdReason` — после голого «подскажу путь» требует то же меню ещё раз, его свободное поле принимает путь. `projects/agent-kit/assets/hooks/ask-judge.md` — та же форма повтора |
| Зависимости | `task-flow-script.mjs` берёт `menuOptions` из `flow-verdict.mjs`, который он уже импортирует; `plan-commands.mjs` берёт `stuckMenu` из `plan-proof.mjs`, который он уже импортирует; `plan-commands.mjs` не импортирует `flow-verdict.mjs` |
| Зацепление | `projects/agent-kit/assets/checks/plan-commands.mjs` исходящие 6 → 6; `projects/agent-kit/assets/checks/task-flow-script.mjs` исходящие 16 → 16; `projects/agent-kit/assets/checks/plan-proof.mjs` исходящие 0 → 0; `projects/agent-kit/assets/checks/flow-verdict.mjs` исходящие 2 → 2; `projects/agent-kit/tests/plan-proof.test.sh` исходящие 1 → 1 |
| Паттерны | паттерна нет: одна функция формы окна рядом с `planWindow`, одна ветка в вердикте и строка текста отказа |
| Термины | «меню застрявшего шага» — окно, которого требует `turn-exit-guard`; новых слов в глоссарий нет |
| Данные | вход хука `AskUserQuestion` от хоста через `plan-ask-guard.sh`: меню при непрочитанном плане — проход; меню при плане, правленном после коммита, — проход; третий вариант — отказ; ключ другой задачи — отказ; превью у варианта — отказ; слово одобрения в вопросе — отказ. new: SC-AK-2461; `projects/agent-kit/tests/plan-proof.test.sh` |
| Границы | окно о плане, выход из режима плана и вопрос с другими вариантами до чтения ролями отказываются, как раньше; ответ меню метку одобрения не пишет — `flow-plan.mjs` читает только ответ на окно «Одобряете план RT-N?»; варианты меню берутся из `words.menu` модели хода, как в отказе `turn-exit-guard`; что меню спрашивается только после отказа выхода, судит `ask-judge.md`, этот охранник — нет |
| Приоритет | надёжность над простотой: пропускается только точная форма меню, любое отличие отказывается |
| Бюджет | `projects/agent-kit/assets/checks/plan-proof.mjs` плюс 16; `projects/agent-kit/assets/checks/plan-commands.mjs` плюс 3; `projects/agent-kit/assets/checks/task-flow-script.mjs` плюс 2; `projects/agent-kit/assets/checks/flow-verdict.mjs` плюс 0; новых файлов кода: 0; новых зависимостей: 0 |

## След задачи

| Что | Где |
| --- | --- |
| Specs (правится) | `docs/specs/agent-kit/turn-guards/plan-read/` |
| Code (правится) | `projects/agent-kit/assets/checks/plan-proof.mjs` |
| Code (правится) | `projects/agent-kit/assets/checks/plan-commands.mjs` |
| Code (правится) | `projects/agent-kit/assets/checks/task-flow-script.mjs` |
| Code (правится) | `projects/agent-kit/assets/checks/flow-verdict.mjs` |
| Code (правится) | `projects/agent-kit/assets/hooks/ask-judge.md` |
| Code (правится) | `projects/agent-kit/tests/plan-proof.test.sh` |
| Docs (правится) | `docs/plans/session-cost.md` |
| Docs (правится) | `docs/plans/session-cost-findings.md` |
| Rules | `.claude/skills/task-flow-plan/` |

## Что считается сделанным

- Утверждение о меню и сценарий SC-AK-2461 стоят в спеке `plan-read`; шесть проверок сценария
  зелёные через хук.
- Раскладка в `tools/` и `.claude/hooks/` совпадает с источником: `pnpm run agent-kit:check` зелёный.
- План эпика: RT-4019 «выброшено» по слову владельца 08.12, RT-4043 в составе; находки ревью правил
  RT-4018 лежат в файле находок рядом с планом эпика, как велит `task-flow-archive`.

## Этапы

### 1. Меню проходит охранник

- **Steps:**
    1. Утверждение о меню и сценарий SC-AK-2461 в спеке plan-read
       Check: `set -o pipefail; cat docs/specs/agent-kit/turn-guards/plan-read/spec.md docs/specs/agent-kit/turn-guards/plan-read/scenarios.md docs/specs/agent-kit/turn-guards/plan-read/implementation.md | grep -c 'stuck step\|SC-AK-2461'` → >= 3
    2. Форма меню в вердикте окна, повтор меню в отказе выхода и раскладка
       Check: `set -o pipefail; grep -l 'stuckMenu\|menu(key)\|the same menu again' tools/plan-proof.mjs tools/plan-commands.mjs tools/task-flow-script.mjs tools/flow-verdict.mjs | wc -l | tr -d ' '` → = 4
    3. Шесть проверок SC-AK-2461 через хук зелёные
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/plan-proof.test.sh | grep -c 'ok   SC-AK-2461'` → = 6
- **Readiness sign:** меню застрявшего шага проходит при любом состоянии плана, окно другой формы отказывается.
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
