# План

**Task:** RT-4154 · **Branch:** RT-4154-report-by-branch
**Путь:** полный · около 400 строк · новая команда отчёта серии
**Spec:** `docs/specs/agent-kit/series-report/spec.md`
**Behaviour:** changes
**Причина:** числа вехи считают три команды за разные окна, полный ход они узнают по признаку, которого больше нет, и сохранённой базы нет — `docs/plans/step-engine.md`

## Точки

- **A:** чтобы узнать, стало ли лучше после дня серии, надо запустить три команды и сложить числа
  руками. Ни одной новой ветки полного хода отчёт о деньгах не находит: второй круг ревью теперь идёт
  сообщением роли, а отчёт ищет второй запуск. База уже плывёт: 17 веток 09.12, 16 — 10.12.
- **Эта задача доводит до:** владелец запускает одну команду и видит, прошла ли веха по каждому из
  четырёх чисел, число каждой ветки, вход в сессию и сохранённую базу рядом. Чего нельзя посчитать,
  названо словами.
- **Что меняется в базе:** полный ход теперь узнаётся по трём ролям, набору и PR. На тех же журналах
  это 26 веток вместо 17. Пороги владельца прежние. Прежний счёт — 17 веток, $50.03 и 6.6 сообщения —
  стоит в файле базы строкой, и отчёт печатает его рядом с новым.
- **Признак:** `bash tools/tests/series-report.test.sh` → `0 failures`, сегодня набора нет.
  `pnpm run series:report -- --since 2026-11-10 --until 2026-12-09` находит те же 26 веток, что лежат в
  файле базы, и называет двадцать седьмую, `RT-4075`: часть её журналов удалена с диска.
- **Веха G эпика:** та же команда сравнивает базу с временем после выпуска 0.51.0 по отказам шлюза
  правил на сессию. Меньше трёх сессий — «данных мало».

## След задачи

| Что | Где |
| --- | --- |
| Отчёт (правится) | `tools/series-report.mjs`, `tools/series-report-model.mjs` |
| Журналы копий и деньги веток (правится) | `tools/session-journals.mjs`, `tools/session-time.mjs` |
| Наборы (правится) | `tools/tests/series-report.test.sh`, `tools/tests/session-time.test.sh` |
| База (правится) | `docs/plans/series-base.jsonl` |
| Команда и её описание (правится) | `package.json`, `docs/COMMANDS.md` |
| Спека (правится) | `docs/specs/agent-kit/series-report/spec.md`, `docs/specs/agent-kit/series-report/scenarios.md`, `docs/specs/agent-kit/series-report/implementation.md`, `docs/specs/agent-kit/scenarios.md`, `docs/specs/agent-kit/spec.md` |
| План эпика, план серии и находки ревью (правится) | `docs/plans/series-report.md`, `docs/plans/step-engine.md`, `docs/plans/series-report-findings.md` |
| Определение отказа, которое не меняется | `docs/specs/agent-kit/refusal-line/spec.md` |

## Решение

| Часть | Что выбрано |
| --- | --- |
| Модули | `tools/series-report-model.mjs:branchCollector` — собирает из записей журнала роли, набор, PR, сессии и отказы каждой ветки; `tools/series-report-model.mjs:milestoneOf` — сравнивает четыре числа вехи с порогами; `tools/series-report.mjs:main` — читает журналы и печатает отчёт; `tools/session-journals.mjs:copyJournals` (вызовы не меняются) — где лежат журналы копий дерева, вынесено из `session-time.mjs` |
| Зависимости | команда импортирует модель, места журналов и счётчик отказов; модель берёт уже открытые соседям `runsSet`, `opensPr` и `REVIEW_ROLES` и диска не читает. Четыре числа команда получает запуском: деньги и сообщения — `session-time.mjs`, переделку — `task-rework.mjs`, вход — `agent-kit cost` собранного пакета, версию пакета и момент метки `rt-agent-kit@0.51.0` — git. Эти команды о ней не знают |
| Зацепление | `tools/series-report.mjs` исходящих 0 → 3; `tools/series-report-model.mjs` исходящих 0 → 2; `tools/session-journals.mjs` исходящих 0 → 0; `tools/session-time.mjs` исходящих 4 → 5; циклов нет; импортов мимо входа нет |
| Паттерны | Dependency Inversion — `tools/series-report-model.mjs:branchCollector`: записи и окно приходят аргументом, решение проверяется без файла; отброшено: чтение журнала внутри счёта |
| Термины | полный ход, база серии; оба стоят в разделе терминов новой спеки |
| Данные | журналы сессий и ролей всех копий; ответы названных команд; окно `--since` и `--until`; файл базы: первая строка — окно, итоги и прежний счёт, дальше по строке на ветку, пустое число значит «нет данных». Строку `RT-4075` с причиной вносит рука: её деньги и сообщения — разница двух снимков из разбора. Отказ с кодом 1: нет журнала, конец окна раньше начала, чужой ключ, строка базы не JSON. Нет базы, метки, собранного пакета или цены — «нет данных». Сценарии спеки: SC-AK-2728…SC-AK-2734; `tools/tests/series-report.test.sh` |
| Границы | не меняются: определение отказа, счёт денег и шагов в `session:time`, пороги владельца; новых сетевых адресов нет; текста сообщений команда не печатает |
| Приоритет | точность выше скорости: журналы читаются целиком, отчёт отвечает за две минуты |
| Бюджет | `tools/series-report.mjs` до 240 строк; `tools/series-report-model.mjs` до 170 строк; `tools/session-journals.mjs` до 70 строк; `tools/session-time.mjs` до 393 строк; новых файлов кода: 3; новых зависимостей: 0 |

## Этапы

### 1. Одна команда печатает числа вехи

- **Steps:**
    1. Отчёт о деньгах отдаёт число каждой ветки, а места журналов лежат отдельным модулем; прежние ответы те же
       Check: `set -o pipefail; grep -q "from './session-journals.mjs'" tools/session-time.mjs && VERBOSE=1 bash tools/tests/session-time.test.sh 2>/dev/null | grep -oE 'the money of a branch stands by its name| 0 failures$' | sort -u | wc -l | tr -d ' '` → = 2
    2. Отчёт серии считает отказы, сессии, деньги, сообщения и четыре порога; сценарии SC-AK-2728…SC-AK-2734 сходятся
       Check: `set -o pipefail; VERBOSE=1 bash tools/tests/series-report.test.sh 2>/dev/null | grep -oE 'SC-AK-27(2[89]|3[0-4])| 0 failures$' | sort -u | wc -l | tr -d ' '` → = 8
- **Readiness sign:** одна команда печатает веху и число каждой ветки.
- **Verified by:** `bash tools/tests/series-report.test.sh` — в последней строке `0 failures`

### 2. База и тексты

- **Steps:**
    1. Файл базы держит деньги и сообщения 27 веток окна с 10.11 по 09.12
       Check: `grep -cE '"branch":"RT-[^"]+".*"dollars":[0-9.]+,"owner":[0-9]+' docs/plans/series-base.jsonl` → = 27
    2. Отчёт на настоящих журналах сам находит 26 веток базы, а двадцать седьмую называет
       Check: `set -o pipefail; pnpm -s run series:report -- --since 2026-11-10 --until 2026-12-09 | grep -E '^  RT-[0-9]+-' | grep -vc 'нет в журналах'` → = 26
    3. План серии называет базу по файлу, а описание команд — новую команду
       Check: `grep -q 'docs/plans/series-base.jsonl' docs/plans/step-engine.md && grep -q 'pnpm run series:report' docs/COMMANDS.md` → exit 0
    4. Спека держит сценарии SC-AK-2728…SC-AK-2734 и привязку к коду
       Check: `set -o pipefail; test -f docs/specs/agent-kit/series-report/implementation.md && node tools/check-specs.mjs >/dev/null && grep -cE '^### SC-AK-27(2[89]|3[0-4]) ' docs/specs/agent-kit/series-report/scenarios.md` → = 7
    5. План эпика называет RT-4154 в работе
       Check: `grep -cE 'RT-4154 — .*в работе' docs/plans/series-report.md` → = 1
- **Readiness sign:** база лежит рядом с планом, и отчёт её читает.
- **Verified by:** `node tools/check-specs.mjs` — расхождений нет

## Чего эта работа не делает

- Не останавливает рост входа: RT-4155.
- Не читает записей оркестратора: они появятся в день 10.
- Не меняет, как `session:time` узнаёт шаги задачи: его среднее по ветке — не число вехи.
