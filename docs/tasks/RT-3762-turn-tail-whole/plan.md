# План

**Task:** RT-3762 · **Branch:** RT-3762-turn-tail-whole
**Spec:** `docs/specs/agent-kit/turn-guards/spec.md`
**Behaviour:** changes

## Точки

- **A:** на пакете 0.42.1 из двенадцати записей куска воспроизводятся четыре механизма. Хук совести конца хода
  `projects/agent-kit/assets/hooks/conscience-guard.sh` читает последние 400 строк записи, и на длинном ходе его
  находка теряется. Судья вопросов `projects/agent-kit/assets/hooks/ask-judge.md` ищет прежний ответ владельца по
  всему разговору и засчитывает ответ прошлой задачи. После сжатия контекста
  `projects/agent-kit/assets/hooks/facts.sh:rt_fact_window_fill` считает заполненность по записи до сжатия, а метка
  остановки из `projects/agent-kit/assets/hooks/window-fill-guard.sh` не снимается. Семь записей описывают хуки,
  которые выпуск 0.38.0 заменил.
- **Эта задача доводит до:** хук совести судит весь ход, судья вопросов не засчитывает ответ прошлой задачи, после
  сжатия первые вызовы проходят и ход не отпускается по старой метке. Записи своего дерева, которые не
  воспроизводятся, переведены в «сделано» 28.11 до плана.
- **Признак:** сценарии SC-AK-2026…SC-AK-2029 и SC-AK-2031 красные на прежнем коде и зелёные на новом в
  `projects/agent-kit/tests/window-fill-guard.test.sh`, `projects/agent-kit/tests/conscience-guard.test.sh` и
  `projects/agent-kit/tests/turn-exit-guard.test.sh`; SC-AK-2030 — прогон судьи вопросов по записанному ходу с
  ответом прошлой задачи в `projects/agent-kit/tests/judge-replay.mjs` держит вопрос на прежнем тексте и пропускает
  на новом.
- **Веха G эпика:** правка влита в main и выпущена новой версией `@rt-tools/agent-kit`.
- **Метрика:** нет: чинятся хвост записи, ответ прошлой задачи и заполненность окна до сжатия.

## Решение

| Часть       | Что выбрано |
| ----------- | ----------- |
| Модули      | `projects/agent-kit/assets/hooks/facts.sh:rt_fact_window_fill` — считает заполненность по записям после последней границы сжатия; `projects/agent-kit/assets/hooks/window-fill-guard.sh:stop_file` — метка остановки снимается до ранних выходов, когда после сжатия замера ещё нет или новый замер ниже порога; `projects/agent-kit/assets/hooks/facts.sh:rt_fact_window_stop_live` — метка действует, только если после неё нет границы сжатия; её читают `projects/agent-kit/assets/hooks/turn-exit-guard.sh` и `rt_fact_window_over_stop`, и ход после сжатия без единого вызова не отпускается по старой метке; `projects/agent-kit/assets/hooks/conscience-guard.sh:found` — читает записи текущего хода целиком; `projects/agent-kit/assets/hooks/ask-judge.md` — прежний ответ ищется только по текущей задаче |
| Зависимости | новых нет: `window-fill-guard.sh` и `turn-exit-guard.sh` по-прежнему читают `facts.sh` |
| Зацепление  | кода нет: правятся оболочечные хуки и текст судьи, проверка зацепления читает модули JavaScript |
| Паттерны    | паттерна нет: условие в выборке jq, удаление файла и одна фраза правила |
| Термины     | новых слов нет: сжатие названо в спеке словом «squeeze», ход — словом «turn» |
| Данные      | запись сессии: без сжатия; со сжатием и расходом после него; со сжатием без расхода после него; метка остановки до сжатия и ход без вызовов после него; ход длиннее 400 строк с находкой роли в начале; вопрос новой задачи после ответа владельца прошлой. SC-AK-2026, SC-AK-2027, SC-AK-2028, SC-AK-2029, SC-AK-2030, SC-AK-2031, `projects/agent-kit/tests/window-fill-guard.test.sh`, `projects/agent-kit/tests/conscience-guard.test.sh`, `projects/agent-kit/tests/turn-exit-guard.test.sh`, `projects/agent-kit/tests/judge-replay.mjs` |
| Границы     | пороги, размер окна из настройки дерева и тексты отказов не меняются; без сжатия заполненность считается как прежде |
| Приоритет   | надёжность важнее краткости: метка остановки снимается только после сжатия без нового замера или по новому замеру ниже порога |
| Бюджет      | `projects/agent-kit/assets/hooks/facts.sh` плюс 16; `projects/agent-kit/assets/hooks/turn-exit-guard.sh` плюс 2; `projects/agent-kit/tests/turn-exit-guard.test.sh` плюс 40; `projects/agent-kit/assets/hooks/window-fill-guard.sh` плюс 8; `projects/agent-kit/assets/hooks/conscience-guard.sh` плюс 10; `projects/agent-kit/assets/hooks/ask-judge.md` плюс 3; `projects/agent-kit/tests/window-fill-guard.test.sh` плюс 80; `projects/agent-kit/tests/conscience-guard.test.sh` плюс 40; `projects/agent-kit/tests/turn-replay.expected.json` плюс 3; новых файлов кода: 0, новая запись хода в `projects/agent-kit/tests/fixtures/turn-replay/`: 1; новых зависимостей: 0 |

## След задачи

| Что                        | Где                                                    |
| -------------------------- | ------------------------------------------------------ |
| Спек хуков хода (правится) | `docs/specs/agent-kit/turn-guards/spec.md`             |
| Сценарии (правится)        | `docs/specs/agent-kit/turn-guards/scenarios.md`        |
| Привязки (правится)        | `docs/specs/agent-kit/turn-guards/implementation.md`   |
| Законы                     | `docs/constitution/verifiability.md`                   |
| Правила                    | `.claude/skills/cargo-triage/`, `.claude/skills/testing/` |
| Факты хуков (правится)     | `projects/agent-kit/assets/hooks/facts.sh`             |
| Страж окна (правится)      | `projects/agent-kit/assets/hooks/window-fill-guard.sh` |
| Хук совести (правится)     | `projects/agent-kit/assets/hooks/conscience-guard.sh`  |
| Выход хода (правится)      | `projects/agent-kit/assets/hooks/turn-exit-guard.sh`   |
| Тест выхода (правится)     | `projects/agent-kit/tests/turn-exit-guard.test.sh`     |
| Судья вопросов (правится)  | `projects/agent-kit/assets/hooks/ask-judge.md`         |
| Тест стража (правится)     | `projects/agent-kit/tests/window-fill-guard.test.sh`   |
| Тест совести (правится)    | `projects/agent-kit/tests/conscience-guard.test.sh`    |
| Записи ходов (правится)    | `projects/agent-kit/tests/fixtures/turn-replay/`, `projects/agent-kit/tests/turn-replay.expected.json` |

## Вердикты по записям

Вердикт каждой записи с миссией, файлом и строкой стоит в записи архива `docs/archive/RT-3763-cargo-skeptic.md`
(задача RT-3763, правило `cargo-triage-validate`). Здесь они не повторяются, ниже только то, что из них следует.

- Не воспроизводятся на 0.42.1, хуки заменены выпуском 0.38.0: `8c4575bc9060`, `8c436e708f4a`, `802f6f5afd16`,
  `e99751f8854c`, разборы `2026-11-13-guards-lock-each-other.md`, `2026-11-13-all-scenarios-of-the-blocked-day.md`,
  `2026-11-13-mission-failed-work-blocked-by-own-checks.md`. Записи своего дерева переводятся в «сделано» с
  названием выпуска 0.38.0, записи соседнего дерева закрывает публикующий выпуск.
- Чинятся здесь, промах кода пакета или документации, миссия: служит: `44da5b81705e` — ответ прошлой задачи;
  `539de63a553f` — заполненность окна после сжатия. `961242afd696` — хвост в 400 строк остался в хуке совести. Вред там обратный:
  находка роли теряется, и ход проходит. Правка служит миссии — промах исполнителя ловится, а не пропускается.
- Промах исполнителя, миссии не служит: `6b5bbc1aa2d9`. SC-AK-1433 держит ход после вопроса владельца о ходе
  работы нарочно: вопрос толкает работу дальше, ответ даётся вместе со следующим шагом. Запись соседнего дерева:
  карантин или закрытие решает владелец окном при закрытии эпика.
- Переходит в эпик RT-3755: разбор `2026-11-23-session-stuck-waiting-for-kit-session.md` — выход хода при отказе
  хоста; ключ вписан в карточку RT-3755.

## Что считается готовым

- Сценарии SC-AK-2026…SC-AK-2029 записаны и покрыты тестами стража окна и хука совести.
- SC-AK-2031 записан и покрыт тестом выхода хода: метка до сжатия ход не отпускает.
- SC-AK-2030 записан, прогон судьи вопросов по записанному ходу краснел на прежнем тексте и проходит на новом.
- Тесты хуков пакета зелёные.
- PR задачи открывается после слияния PR RT-3763 в ветку эпика: план ссылается на его запись архива.

## Этапы

### 1. Договорённость и красные тесты

- **Шаги:**
    1. Сценарии SC-AK-2026…SC-AK-2031 записаны в спеке хуков хода
       Проверка: `grep -cE "^### SC-AK-20(2[6-9]|3[01]) " docs/specs/agent-kit/turn-guards/scenarios.md` → = 6
    2. Тест сжатия краснеет на прежнем коде
       Проверка: `bash projects/agent-kit/tests/window-fill-guard.test.sh` → exit 1
    3. Тест длинного хода краснеет на прежнем коде
       Проверка: `bash projects/agent-kit/tests/conscience-guard.test.sh` → exit 1
    4. Прогон судьи вопросов по записи хода SC-AK-2030 краснеет на прежнем тексте
       Проверка: `node projects/agent-kit/tests/judge-replay.mjs --key ask --only 2030- > "${TMPDIR:-/tmp}/rt3762-judge.log"; grep -c "^mismatch 2030-" "${TMPDIR:-/tmp}/rt3762-judge.log"` → >= 1
    5. Тест выхода хода по старой метке после сжатия краснеет на прежнем коде
       Проверка: `bash projects/agent-kit/tests/turn-exit-guard.test.sh` → exit 1
- **Признак готовности:** три теста и прогон судьи падают именно на новых сценариях.
- **Чем проверяется:** три теста — провалы с номерами SC-AK-2026…SC-AK-2029 и SC-AK-2031; прогон судьи держит
  новый вопрос.

### 2. Правка

- **Шаги:**
    1. Заполненность окна считается после последнего сжатия, метка остановки снимается до ранних выходов
       Проверка: `bash projects/agent-kit/tests/window-fill-guard.test.sh && grep -c "SC-AK-202[67]" projects/agent-kit/tests/window-fill-guard.test.sh` → >= 2
    2. Метка остановки до сжатия не отпускает ход
       Проверка: `bash projects/agent-kit/tests/turn-exit-guard.test.sh && grep -c "SC-AK-2031" projects/agent-kit/tests/turn-exit-guard.test.sh` → >= 1
    3. Хук совести читает текущий ход целиком
       Проверка: `bash projects/agent-kit/tests/conscience-guard.test.sh && grep -c "SC-AK-202[89]" projects/agent-kit/tests/conscience-guard.test.sh` → >= 2
    4. Правка хуков пакета разложена в дерево: прогон судьи читает разложенную копию `.claude/hooks/`
       Проверка: `pnpm run agent-kit:check` → exit 0
    5. Судья вопросов ищет прежний ответ только по текущей задаче
       Проверка: `node projects/agent-kit/tests/judge-replay.mjs --key ask --only 2030-` → exit 0
    6. Привязки спеки называют новые сценарии
       Проверка: `grep -cE "SC-AK-20(2[6-9]|3[01])" docs/specs/agent-kit/turn-guards/implementation.md` → >= 6
    7. Проверки хуков пакета проходят
       Проверка: `pnpm exec nx run @rt-tools/agent-kit:test-hooks` → exit 0
- **Признак готовности:** тесты стража окна, выхода хода, хука совести и все тесты хуков зелёные.
- **Чем проверяется:** `pnpm exec nx run @rt-tools/agent-kit:test-hooks` — код выхода 0.

## Чего задача не делает

- Выход хода при отказе хоста: эпик RT-3755.
- Слияние в main и выпуск пакета: шаги эпика RT-3753 после слияния этой задачи, записаны в его плане.
