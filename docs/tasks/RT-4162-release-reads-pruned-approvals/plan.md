# План

**Task:** RT-4162 · **Branch:** RT-4162-release-reads-pruned-approvals
**Путь:** полный · 30 строк · правится проверка перед выпуском
**Behaviour:** unchanged — правится проверка перед выпуском, приложения и пакеты не тронуты
**Причина:** запись о согласии ищется только на диске, а архив держит её там неделю — #4162

## Точки

- **A:** выпуск кита 0.61.0 не запускается: проверка не находит согласия о работе, которую владелец
  одобрил и влил больше недели назад.
- **Эта задача доводит до:** выпуск запускается. Согласие старше недели проверка берёт из истории.
- **Признак:** `node tools/check-kit-approval.mjs --publish ui-kit-v2` — сегодня отказ и код 1, после
  правки `check-kit-approval: no visible kit edit without approvals` и код 0.

## След задачи

| Что | Где |
| --- | --- |
| Проверка (правится) | `tools/check-kit-approval.mjs` |
| Набор (правится) | `tools/tests/check-kit-approval.test.sh` |
| Где правило исполняется (правится) | `.claude/skills/kit-approval/implementation.md` |
| Правила, которые не меняются | `.claude/skills/kit-approval/SKILL.md`, `.claude/skills/archive-record/SKILL.md` |

## Решение

| Часть | Что выбрано |
| --- | --- |
| Модули | `tools/check-kit-approval.mjs:taskRecordOf` — находит запись задачи: папка, архив, затем история; теперь открыта набору; `tools/check-kit-approval.mjs:prunedRecordOf` — читает снятую запись из истории |
| Зависимости | модуль по-прежнему не берёт ничего у соседей; новых импортов нет |
| Зацепление | `tools/check-kit-approval.mjs` исходящих 0 → 0; циклов нет; импортов мимо входа нет |
| Паттерны | no pattern: одна функция с одним вызовом |
| Термины | новых нет: запись о согласии названа в правиле `kit-approval` |
| Данные | номер задачи и файл `docs/archive/<задача>-*` в полной истории (`--full-history`) нынешней ветки и `origin/main`. Запись есть на диске — берётся она; снята — коммит, который последним её добавил или изменил, и снятая внутри влитого эпика тоже; не было никогда — записи нет, и выпуск отказан. Запись откаченной работы от снятой по сроку не отличается: предел назван в описании проверки. no number: у проверки нет спеки; `tools/tests/check-kit-approval.test.sh` |
| Границы | не меняются: что считается видимой правкой, какие строки нужны в записи, срок архива; новых сетевых адресов нет |
| Приоритет | точность выше скорости: другие ветки, кроме нынешней и `origin/main`, не смотрятся |
| Бюджет | `tools/check-kit-approval.mjs` до 438 строк; `tools/tests/check-kit-approval.test.sh` до 255 строк; новых файлов кода: 0; новых зависимостей: 0 |

## Этапы

### 1. Согласие находится в истории

- **Steps:**
    1. Снятую запись проверка читает из истории, и снятую внутри эпика тоже, а задача без записи остаётся без неё
       Check: `set -o pipefail; VERBOSE=1 bash tools/tests/check-kit-approval.test.sh | grep -cE 'ok +a record the archive no longer holds is read from the history|ok +a record that came and went inside a merged epic is read too|ok +a task that never had a record has none| 0 failures$'` → = 4
    2. Выпуск второго кита проходит проверку согласий
       Check: `node tools/check-kit-approval.mjs --publish ui-kit-v2` → `check-kit-approval: no visible kit edit without approvals`
    3. Описание проверки называет историю архива
       Check: `grep -cE '^- \*\*who answers for a kit edit\*\*.*then from its history' .claude/skills/kit-approval/implementation.md` → = 1
- **Readiness sign:** выпуск 0.61.0 больше не отказан.
- **Verified by:** `node tools/check-kit-approval.mjs --publish ui-kit-v2` — код 0

## Чего эта работа не делает

- Не меняет срок записи в архиве: его назначил владелец.
- Сам выпуск 0.61.0 идёт после слияния.
