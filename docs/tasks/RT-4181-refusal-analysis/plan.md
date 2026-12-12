# План

**Task:** RT-4181 · **Branch:** RT-4181-refusal-analysis
**Путь:** полный · около 230 строк · печать трёх источников и разбор отказов окна до
**Spec:** `docs/specs/agent-kit/refusal-line/spec.md`
**Behaviour:** changes
**Причина:** что агент делал перед отказами трёх источников, не разобрано, и команды, которая печатает три источника по списку веток и окну, нет — `docs/plans/refusal-sources.md`

## Точки

- **A:** три источника дают 14,85 отказа на ветку в окне 10.12–11.12 на 13 ветках. Это число
  посчитано сценарием в папке сессии: команда пакета печатает отказы по веткам и источникам
  журнала, а три источника эпика и окно не знает.
- **Эта задача доводит до:** команда `refusal-read.mjs --sources` печатает три источника по списку
  веток и окну. Разбор называет для каждой проверки классы действий агента перед отказом, их число,
  причину, шумовой порог и цель следующей задачи.
- **Признак:** на журналах копий дерева команда печатает 127, 39 и 27 и последней строкой
  `total: 193 on 13 branches, 14.85 per branch`. Суммы классов разбора по проверкам равны числам
  команды. Сегодня ключа `--sources` нет.
- **Веха G эпика:** три источника не больше 7,4 на ветку. Эта задача даёт вехе команду замера и
  причины, которые правят задачи 2–4.
- **Метрика:** нет: задача разбирает отказы и даёт команду замера, правила не правит.

## Решение

| Часть | Что выбрано |
| --- | --- |
| Модули | `projects/agent-kit/assets/checks/refusal-sources.mjs:sourceOf` — относит строку отказа к одному из трёх источников или ни к одному; `projects/agent-kit/assets/checks/refusal-sources.mjs:sourcesOf` — сводит строки в числа источников и их проверок; `projects/agent-kit/assets/checks/refusal-read.mjs:windowOf` — оставляет строки названных веток и дней; `projects/agent-kit/assets/checks/refusal-read.mjs:sourcesTableOf` — печатает три источника и итог на ветку |
| Зависимости | команда импортирует таблицу источников и определение строки; таблица не импортирует ничего и диск не читает; набор сценариев зовёт команду, а не модули |
| Зацепление | `projects/agent-kit/assets/checks/refusal-read.mjs` исходящих 1 → 2; `projects/agent-kit/assets/checks/refusal-sources.mjs` исходящих 0; циклов нет; импортов мимо входа нет |
| Паттерны | Strategy таблицей строк — `projects/agent-kit/assets/checks/refusal-sources.mjs:SOURCES`: три источника — три строки с правилом отбора, новый источник добавляет строку и не правит ветвление; отброшено: цепочка `if` в печати команды. Dependency Inversion — `projects/agent-kit/assets/checks/refusal-sources.mjs:sourcesOf`: строки приходят аргументом, сведение проверяется без журнала; отброшено: чтение журналов внутри таблицы |
| Термины | три источника — дрейф плана (`plan-drift`), вход из передачи (`handover-entry`), стоп-вызовы (`stop-calls`); окно — дни с `--since` по `--until` включительно, по UTC. Слова встают в раздел терминов спеки `refusal-line` |
| Данные | строки отказа журналов копий дерева. Дрейф плана — проверки `flow-step-guard`, `task-flow`, `plan-drift-stop`, `plan-ask-guard`, `grill-gate` любого источника; вход из передачи — `skill-gate` источника `hook`; стоп-вызовы — прочие строки источника `stop`; остальное в три источника не входит. `--branches` — имена через запятую, пустой список отказан; `--since` и `--until` — даты `ГГГГ-ММ-ДД`, другая запись отказана кодом 1. На ветку делится на число названных веток, без `--branches` — на число веток со строками. new: SC-AK-2742…SC-AK-2744; SC-AK-2720 как образец; `projects/agent-kit/tests/refusal-line.test.sh` |
| Границы | не меняются: строка отказа, её схема и версия, печать по веткам, `--lines` и `--written` без новых ключей, отчёт серии; текста сообщений и команд команда не печатает; новых сетевых адресов нет |
| Приоритет | точность выше скорости: строка, не попавшая в источник, не теряется, а остаётся вне трёх источников и видна в печати по веткам |
| Бюджет | `projects/agent-kit/assets/checks/refusal-read.mjs` до 140 строк; `projects/agent-kit/assets/checks/refusal-sources.mjs` до 60 строк; новых файлов кода: 1; новых зависимостей: 0 |

## След задачи

| Что | Где |
| --- | --- |
| Таблица источников (правится) | `projects/agent-kit/assets/checks/refusal-sources.mjs`, `tools/refusal-sources.mjs` |
| Команда (правится) | `projects/agent-kit/assets/checks/refusal-read.mjs`, `tools/refusal-read.mjs` |
| Набор (правится) | `projects/agent-kit/tests/refusal-line.test.sh` |
| Спека (правится) | `docs/specs/agent-kit/refusal-line/spec.md`, `docs/specs/agent-kit/refusal-line/scenarios.md`, `docs/specs/agent-kit/refusal-line/implementation.md` |
| Разбор (правится) | `docs/plans/refusal-sources-analysis.md` |
| План эпика (правится) | `docs/plans/refusal-sources.md` |
| Отчёт серии, который читает команду | `tools/series-report-model.mjs`, `tools/tests/series-report.test.sh` |
| Законы | `docs/constitution/observability.md`, `docs/constitution/verifiability.md` |

## Что считается сделанным

- `refusal-read.mjs --sources` на журналах копий дерева печатает для 13 веток окна 127, 39 и 27.
- Разбор называет для каждой проверки трёх источников классы, их число, причину, шумовой порог и
  цель задачи, и суммы классов равны числам команды.
- Наборы `refusal-line` и `series-report` зелёные, дерево держит те же файлы, что пакет.

## Этапы

### 1. Команда печатает три источника по веткам и окну

- **Steps:**
    1. Таблица трёх источников относит строку к источнику, команда отбирает ветки и дни и печатает три источника с итогом на ветку
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/refusal-line.test.sh 2>/dev/null | grep -oE 'SC-AK-274[2-4]| 0 провалов$' | sort -u | wc -l | tr -d ' '` → = 4
    2. Наборы команды и отчёта серии зелёные
       Check: `set -o pipefail; for s in projects/agent-kit/tests/refusal-line.test.sh tools/tests/series-report.test.sh; do bash $s 2>/dev/null | tail -1; done | grep -cE ' 0 (провалов|failures)$'` → = 2
    3. На журналах копий дерева три источника окна до дают 127, 39 и 27
       Check: `set -o pipefail; grep -q -- '--sources' tools/refusal-read.mjs && node tools/refusal-read.mjs --sources --branches RT-3933-chat-widget-fixes,RT-4116-step-rules-injected,RT-4117-day1-release,RT-4128-rules-review-4115,RT-4129-step-record-with-mark,RT-4138-chat-widget-signed-in,RT-4139-entry-support-chat,RT-4140-operator-desk,RT-4141-main-merge-drift,RT-4153-refusals-counted,RT-4154-report-by-branch,RT-4155-entry-threshold,RT-4162-release-reads-pruned-approvals --since 2026-12-10 --until 2026-12-11 "$HOME/.claude/projects/$(dirname "$PWD" | tr -c 'a-zA-Z0-9\n' '-')"-rt-tools* | grep -oE '^[a-z-]+: [0-9]+' | paste -sd' ' -` → `plan-drift: 127 handover-entry: 39 stop-calls: 27 total: 193`
    4. Итог окна до на ветку совпадает с планом эпика
       Check: `set -o pipefail; grep -q -- '--sources' tools/refusal-read.mjs && node tools/refusal-read.mjs --sources --branches RT-3933-chat-widget-fixes,RT-4116-step-rules-injected,RT-4117-day1-release,RT-4128-rules-review-4115,RT-4129-step-record-with-mark,RT-4138-chat-widget-signed-in,RT-4139-entry-support-chat,RT-4140-operator-desk,RT-4141-main-merge-drift,RT-4153-refusals-counted,RT-4154-report-by-branch,RT-4155-entry-threshold,RT-4162-release-reads-pruned-approvals --since 2026-12-10 --until 2026-12-11 "$HOME/.claude/projects/$(dirname "$PWD" | tr -c 'a-zA-Z0-9\n' '-')"-rt-tools* | tail -1` → `total: 193 on 13 branches, 14.85 per branch`
- **Readiness sign:** одна команда печатает три источника окна до теми же числами, что план эпика.
- **Verified by:** `bash projects/agent-kit/tests/refusal-line.test.sh` — в последней строке `0 провалов`

### 2. Разбор: что агент делал перед отказом

- **Steps:**
    1. Дрейф плана разобран: классы четырёх проверок с числом случаев и причиной
       Check: `node -e 'const s={};for(const l of require("fs").readFileSync("docs/plans/refusal-sources-analysis.md","utf8").split("\n")){const m=l.match(/^\| \x60([a-z-]+)\x60 \|[^|]+\| (\d+) \|/);if(m)s[m[1]]=(s[m[1]]??0)+Number(m[2])}console.log(Object.entries(s).map(e=>e.join(" ")).join(" "))'` → `/^flow-step-guard 52 task-flow 33 plan-drift-stop 23 plan-ask-guard 19/`
    2. Вход из передачи разобран: классы `skill-gate` с числом случаев и причиной
       Check: `node -e 'const s={};for(const l of require("fs").readFileSync("docs/plans/refusal-sources-analysis.md","utf8").split("\n")){const m=l.match(/^\| \x60([a-z-]+)\x60 \|[^|]+\| (\d+) \|/);if(m)s[m[1]]=(s[m[1]]??0)+Number(m[2])}console.log(Object.entries(s).map(e=>e.join(" ")).join(" "))'` → `/ plan-ask-guard 19 skill-gate 39/`
    3. Стоп-вызовы разобраны: классы двух проверок с числом случаев и причиной
       Check: `node -e 'const s={};for(const l of require("fs").readFileSync("docs/plans/refusal-sources-analysis.md","utf8").split("\n")){const m=l.match(/^\| \x60([a-z-]+)\x60 \|[^|]+\| (\d+) \|/);if(m)s[m[1]]=(s[m[1]]??0)+Number(m[2])}console.log(Object.entries(s).map(e=>e.join(" ")).join(" "))'` → `flow-step-guard 52 task-flow 33 plan-drift-stop 23 plan-ask-guard 19 skill-gate 39 turn-exit-guard 24 git-guard-draft-ready 3`
    4. Каждый источник называет шумовой порог на ветку и цель своей задачи
       Check: `grep -cE '^\*\*(Шумовой порог|Цель задачи)' docs/plans/refusal-sources-analysis.md` → = 6
- **Readiness sign:** у каждого отказа трёх источников окна до есть класс, а у класса — причина.
- **Verified by:** `grep -c 'Не разобрано' docs/plans/refusal-sources-analysis.md` — 0

### 3. Тексты и установка

- **Steps:**
    1. Спека называет ключи `--sources`, `--branches`, `--since`, `--until` и сценарии SC-AK-2742…SC-AK-2744
       Check: `set -o pipefail; node tools/check-specs.mjs >/dev/null && grep -cE '^### SC-AK-274[2-4] ' docs/specs/agent-kit/refusal-line/scenarios.md` → = 3
    2. Дерево держит те же файлы, что пакет
       Check: `pnpm -s run agent-kit:check >/dev/null 2>&1 && test -f tools/refusal-sources.mjs` → exit 0
    3. План эпика называет RT-4181 в работе
       Check: `grep -cE 'RT-4181 — .*в работе' docs/plans/refusal-sources.md` → = 1
- **Readiness sign:** тексты говорят то же, что код и разбор.
- **Verified by:** `node tools/check-specs.mjs` — расхождений нет

## Чего эта работа не делает

- Не правит хуки и правила трёх источников: это RT-4183, RT-4184 и RT-4182 по этому разбору.
- Не меняет отчёт серии: веху G он меряет командой `--sources` по своим веткам.
- Не разбирает остальные отказы окна, 4,85 на ветку, и сбой диспетчера 20.11.
- Цель задачи 2–4, которую разбор меняет, идёт владельцу окном, и план эпика правится по его слову.
