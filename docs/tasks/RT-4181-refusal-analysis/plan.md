# План

**Task:** RT-4181 · **Branch:** RT-4181-refusal-analysis
**Путь:** полный · около 300 строк · печать трёх источников, имя отказов без имени и разбор отказов окна до
**Spec:** `docs/specs/agent-kit/refusal-line/spec.md`
**Behaviour:** changes
**Причина:** что агент делал перед отказами трёх источников, не разобрано; команды, которая печатает три источника по списку веток и окну, нет; 11 отказов этих проверок строка отказа записывает без имени — `docs/plans/refusal-sources.md`

## Точки

- **A:** три источника дают 14,85 отказа на ветку в окне 10.12–11.12 на 13 ветках. Это число
  посчитано сценарием в папке сессии: команда пакета не знает трёх источников и окна. Ещё 11
  отказов окна строка отказа называет `unnamed`: 9 превышений срока `flow-step-guard`, 1 —
  `plan-ask-guard`, 1 требование начала шлюза правил.
- **Эта задача доводит до:** команда `refusal-read.mjs --sources` печатает три источника, отказы
  вне них и итог на ветку по списку веток и местным суткам, как `series:report`. Превышение срока
  хука и требование начала шлюза названы своей проверкой. Разбор называет для каждой проверки
  классы действий агента перед отказом, их число, причину, шумовой порог и цель задачи 2–4.
- **Веха G эпика сдвигается с 7,4 на 7,8, и план эпика правится по слову владельца.** С названными
  отказами окно до даёт 204 отказа, 15,69 на ветку: дрейф плана 137, вход из передачи 40,
  стоп-вызовы 27. Веха G — половина окна до: 7,85, округлено вниз до 7,8. Цели задач 2–4 в сумме
  7,3 под неё подходят. Слово владельца о сдвиге пишется в ход работы до правки плана эпика.
- **Признак:** на журналах копий дерева команда печатает 137, 40 и 27, вне трёх источников 52 и
  итог `three sources: 204 on 13 branches, 15.69 per branch`. Суммы классов разбора по проверкам
  равны числам команды. Сегодня ключа `--sources` нет.
- **Веха G эпика:** три источника не больше 7,8 на ветку. Эта задача даёт вехе команду замера с
  той же границей суток, что у `series:report`, и причины, которые правят задачи 2–4.
- **Метрика:** нет: задача разбирает отказы и даёт команду замера, правила не правит.

## Решение

| Часть | Что выбрано |
| --- | --- |
| Модули | `projects/agent-kit/assets/checks/refusal-sources.mjs:sourceOf` — относит строку отказа к одному из трёх источников серии или ни к одному; `projects/agent-kit/assets/checks/refusal-sources.mjs:sourcesOf` — сводит строки в числа источников, их проверок и отказов вне них; `projects/agent-kit/assets/checks/refusal-read.mjs:windowOf` — оставляет строки названных веток и местных суток; `projects/agent-kit/assets/checks/refusal-read.mjs:sourcesTableOf` — печатает три источника, отказы вне них и итог на ветку; `projects/agent-kit/assets/checks/record-count.mjs:CHECK_TABLE` — две новые строки: превышение срока хука и требование начала шлюза |
| Зависимости | команда импортирует таблицу источников и определение строки; таблица источников не импортирует ничего и диск не читает; определение строки импортирует таблицу проверок, как сегодня; набор сценариев зовёт команду, а не модули |
| Зацепление | `projects/agent-kit/assets/checks/refusal-read.mjs` исходящих 1 → 2; `projects/agent-kit/assets/checks/refusal-sources.mjs` исходящих 0; `projects/agent-kit/assets/checks/record-count.mjs` исходящих 1 → 1; циклов нет; импортов мимо входа нет |
| Паттерны | Strategy таблицей строк — `projects/agent-kit/assets/checks/refusal-sources.mjs:SERIES_SOURCES`: три источника — три строки с правилом отбора, новый источник добавляет строку и не правит ветвление; отброшено: цепочка `if` в печати команды. Dependency Inversion — `projects/agent-kit/assets/checks/refusal-sources.mjs:sourcesOf`: строки приходят аргументом, сведение проверяется без журнала; отброшено: чтение журналов внутри таблицы. Таблица проверок — `projects/agent-kit/assets/checks/record-count.mjs:CHECK_TABLE`: новая форма текста — новая строка; отброшено: разбор превышения срока в команде |
| Термины | три источника серии — дрейф плана (`plan-drift`), вход из передачи (`handover-entry`), стоп-вызовы (`stop-calls`); это не поле «источник отказа» строки (`hook`, `stop` и другие), спека называет их разными словами. Окно — местные сутки машины с `--since` по `--until` включительно, как у `series:report` |
| Данные | строки отказа журналов копий дерева. Дрейф плана — проверки `flow-step-guard`, `task-flow`, `plan-drift-stop`, `plan-ask-guard`, `grill-gate` любого поля источника; вход из передачи — `skill-gate` поля `hook`; стоп-вызовы — прочие строки поля `stop`; остальное — вне трёх источников. Обе формы превышения срока — «BLOCKED: <хук>.sh ran past its limit» и «BLOCKED: <хук>.sh got N s, all that was left of the timeout» — дают имя хука; превышение срока движка ночи названо хуком, который его звал: отказ платит агент на этом хуке. «Refused by the start requirement» даёт `skill-gate`. Версия строки 1 → 2. `--branches` — полные имена через запятую, пробелы вокруг имени снимаются; пустой список, повтор имени, неверная дата, `--since` позже `--until` и `--sources` вместе с `--lines` отказаны кодом 1. `--branches`, `--since`, `--until` отбирают строки и в печати по веткам, и в `--lines`. На ветку делится на число названных веток, и названная ветка без отказов печатается строкой `without refusals:`; без `--branches` — на число веток с любой строкой окна, «нет ветки» тоже ветка; ни одной ветки — 0.00. Ветка RT-3933 окна — `RT-3933-chat-widget-fixes`: её одну печатает `series:report` за 10–11.12. new: SC-AK-2742…SC-AK-2746; SC-AK-2720 как образец; `projects/agent-kit/tests/refusal-line.test.sh` |
| Границы | не меняются: поля строки отказа и её схема, кроме версии; печать по веткам без новых ключей; ключи и суммы метрик дня — в новых записях меняется только имя проверки у превышения срока и требования начала, и правило спеки говорит об этом; отчёт серии; текста сообщений и команд команда не печатает; новых сетевых адресов нет |
| Приоритет | точность выше скорости: отказ, который не попал в три источника, не теряется — он в строке `other:` и в печати по веткам |
| Бюджет | `projects/agent-kit/assets/checks/refusal-read.mjs` до 150 строк; `projects/agent-kit/assets/checks/refusal-sources.mjs` до 60 строк; `projects/agent-kit/assets/checks/record-count.mjs` плюс 4; новых файлов кода: 1; новых зависимостей: 0 |

### Сценарии

- **SC-AK-2742 — три источника серии:** журнал с отказами `flow-step-guard`, `task-flow`, `plan-drift-stop`
  (поле `stop`), `skill-gate`, `turn-exit-guard`, `dispatch-broken`, `prose-style-guard` и красным
  шагом → `--sources` печатает строки трёх источников с их проверками, `other:` и `three sources:`;
  4 случая.
- **SC-AK-2743 — окно по местным суткам:** при `TZ=Asia/Novosibirsk` строка 09.12 в 18:00 по UTC
  входит в окно с 10.12, строка 11.12 в 18:00 по UTC не входит в окно по 11.12, строка 11.12 в 16:00
  по UTC входит; печать по веткам отбирает так же; 3 случая.
- **SC-AK-2744 — знаменатель:** названная ветка без отказов входит в знаменатель и печатается строкой
  `without refusals:`; без `--branches` знаменатель — ветки со строками окна; пустое окно даёт 0.00;
  3 случая.
- **SC-AK-2745 — отказанный вход:** неверная дата, `--since` позже `--until`, пустой `--branches`,
  повтор ветки, `--sources` вместе с `--lines` — код 1; имя с пробелами вокруг принято; 6 случаев.
- **SC-AK-2746 — отказ без имени получает имя:** превышение срока `flow-step-guard` в обеих формах и
  `plan-ask-guard` дают имя хука, требование начала даёт `skill-gate`; строка несёт версию 2; 5 случаев.

## След задачи

| Что | Где |
| --- | --- |
| Таблица источников (правится) | `projects/agent-kit/assets/checks/refusal-sources.mjs`, `tools/refusal-sources.mjs` |
| Команда (правится) | `projects/agent-kit/assets/checks/refusal-read.mjs`, `tools/refusal-read.mjs` |
| Определение строки (правится) | `projects/agent-kit/assets/checks/record-count.mjs`, `tools/record-count.mjs`, `projects/agent-kit/assets/checks/refusal-line.json`, `tools/refusal-line.json` |
| Набор (правится) | `projects/agent-kit/tests/refusal-line.test.sh` |
| Спека (правится) | `docs/specs/agent-kit/refusal-line/spec.md`, `docs/specs/agent-kit/refusal-line/scenarios.md`, `docs/specs/agent-kit/refusal-line/implementation.md` |
| Разбор (правится) | `docs/plans/refusal-sources-analysis.md` |
| План эпика и план серии (правится) | `docs/plans/refusal-sources.md`, `docs/plans/step-engine.md` |
| Тексты превышения срока, которые называет таблица | `projects/agent-kit/rust/src/answers.rs`, `projects/agent-kit/assets/hooks/time-limit.sh`, `projects/agent-kit/assets/hooks/night-call.sh`, `projects/agent-kit/assets/hooks/skill-gate-start.sh` |
| Метрики дня и отчёт серии, которые читают определение | `docs/specs/agent-kit/work-result/spec.md`, `tools/series-report-model.mjs`, `tools/tests/series-report.test.sh`, `projects/agent-kit/tests/record-count.test.sh` |
| Законы | `docs/constitution/observability.md`, `docs/constitution/verifiability.md` |

## Что считается сделанным

- `refusal-read.mjs --sources` на журналах копий дерева печатает для 13 веток окна 137, 40, 27,
  вне трёх источников 52 и 15,69 на ветку.
- Разбор называет способ, классы каждой проверки с числом, действием агента и причиной, шумовой
  порог на каждую проверку и цели задач 2–4 со словом владельца; суммы классов равны числам команды.
- Наборы `refusal-line`, `record-count` и `series-report` зелёные, дерево держит те же файлы, что пакет.
- План эпика и план серии называют число до 204, 15,69 на ветку и веху G 7,8, старых чисел в них нет;
  колонка базы дня 2 помечена версией 1.

## Этапы

### 1. Команда печатает три источника по веткам и местным суткам

- **Steps:**
    1. Таблица трёх источников, окно, знаменатель, отказ входа и имя превышения срока сделаны по сценариям
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/refusal-line.test.sh 2>/dev/null | grep '^  ok   SC-AK-274[2-6]' | grep -oE 'SC-AK-274[2-6]' | sort | uniq -c | awk '{print $2":"$1}' | paste -sd' ' -` → `SC-AK-2742:4 SC-AK-2743:3 SC-AK-2744:3 SC-AK-2745:6 SC-AK-2746:5`
    2. Наборы команды, метрик дня и отчёта серии зелёные на строке версии 2
       Check: `set -o pipefail; grep -q '"const": 2' projects/agent-kit/assets/checks/refusal-line.json && for s in projects/agent-kit/tests/refusal-line.test.sh projects/agent-kit/tests/record-count.test.sh tools/tests/series-report.test.sh; do bash $s 2>/dev/null | tail -1; done | grep -cE ' 0 (провалов|failures)$'` → = 3
    3. На журналах копий дерева три источника окна до печатаются с числом каждой проверки
       Check: `set -o pipefail; grep -q -- '--sources' tools/refusal-read.mjs && node tools/refusal-read.mjs --sources --branches RT-3933-chat-widget-fixes,RT-4116-step-rules-injected,RT-4117-day1-release,RT-4128-rules-review-4115,RT-4129-step-record-with-mark,RT-4138-chat-widget-signed-in,RT-4139-entry-support-chat,RT-4140-operator-desk,RT-4141-main-merge-drift,RT-4153-refusals-counted,RT-4154-report-by-branch,RT-4155-entry-threshold,RT-4162-release-reads-pruned-approvals --since 2026-12-10 --until 2026-12-11 "$HOME/.claude/projects/$(dirname "$(dirname "$(git rev-parse --path-format=absolute --git-common-dir)")" | tr -c 'a-zA-Z0-9\n' '-')"-rt-tools* | head -3 | paste -sd'|' -` → `plan-drift: 137 — flow-step-guard 61, task-flow 33, plan-drift-stop 23, plan-ask-guard 20|handover-entry: 40 — skill-gate 40|stop-calls: 27 — turn-exit-guard 24, git-guard-draft-ready 3`
    4. Отказы вне трёх источников и итог окна до на ветку печатаются последними строками
       Check: `set -o pipefail; grep -q -- '--sources' tools/refusal-read.mjs && node tools/refusal-read.mjs --sources --branches RT-3933-chat-widget-fixes,RT-4116-step-rules-injected,RT-4117-day1-release,RT-4128-rules-review-4115,RT-4129-step-record-with-mark,RT-4138-chat-widget-signed-in,RT-4139-entry-support-chat,RT-4140-operator-desk,RT-4141-main-merge-drift,RT-4153-refusals-counted,RT-4154-report-by-branch,RT-4155-entry-threshold,RT-4162-release-reads-pruned-approvals --since 2026-12-10 --until 2026-12-11 "$HOME/.claude/projects/$(dirname "$(dirname "$(git rev-parse --path-format=absolute --git-common-dir)")" | tr -c 'a-zA-Z0-9\n' '-')"-rt-tools* | tail -2 | paste -sd'|' -` → `other: 52 on 13 branches, 4.00 per branch|three sources: 204 on 13 branches, 15.69 per branch`
- **Readiness sign:** одна команда печатает три источника окна до и отказы вне них.
- **Verified by:** `bash projects/agent-kit/tests/refusal-line.test.sh` — в последней строке `0 провалов`

### 2. Разбор: что агент делал перед отказом

Строка класса в разборе: `| \`проверка\` | класс | случаев | что агент делал перед отказом | причина |`.
Строка порога: `| проверка | отказов | на ветку | шумовой порог на ветку | что правит задача |`. Слова
владельца и тексты команд из журналов в разбор не переносятся.

- **Steps:**
    1. Способ разбора записан: запись журнала той же сессии и момента, отклонённый вызов и пять вызовов перед ним
       Check: `set -o pipefail; awk '/^## Как разобрано$/{f=1;next} /^## /{f=0} f' docs/plans/refusal-sources-analysis.md | grep -oE 'сесси|момент|пять вызовов' | sort -u | wc -l | tr -d ' '` → = 3
    2. Дрейф плана разобран: классы четырёх проверок с действием агента и причиной
       Check: `node -e 'const [,...w]=process.argv;const s={};let bad=0;for(const l of require("fs").readFileSync("docs/plans/refusal-sources-analysis.md","utf8").split("\n")){const c=l.split("|").map(x=>x.trim());const m=/^\x60([a-z-]+)\x60$/.exec(c[1]??"");if(!m||!/^\d+$/.test(c[3]??""))continue;if(c.length!==7||!c[2]||!c[4]||!c[5]||/^(иное|прочее|другое|разное|всё|все)$/i.test(c[2]))bad++;s[m[1]]=(s[m[1]]??0)+Number(c[3])}console.log(w.map(k=>k+" "+(s[k]??0)).join(" ")+" bad "+bad)' flow-step-guard task-flow plan-drift-stop plan-ask-guard` → `flow-step-guard 61 task-flow 33 plan-drift-stop 23 plan-ask-guard 20 bad 0`
    3. Вход из передачи разобран: классы `skill-gate` с действием агента и причиной
       Check: `node -e 'const [,...w]=process.argv;const s={};let bad=0;for(const l of require("fs").readFileSync("docs/plans/refusal-sources-analysis.md","utf8").split("\n")){const c=l.split("|").map(x=>x.trim());const m=/^\x60([a-z-]+)\x60$/.exec(c[1]??"");if(!m||!/^\d+$/.test(c[3]??""))continue;if(c.length!==7||!c[2]||!c[4]||!c[5]||/^(иное|прочее|другое|разное|всё|все)$/i.test(c[2]))bad++;s[m[1]]=(s[m[1]]??0)+Number(c[3])}console.log(w.map(k=>k+" "+(s[k]??0)).join(" ")+" bad "+bad)' skill-gate` → `skill-gate 40 bad 0`
    4. Стоп-вызовы разобраны: классы двух проверок с действием агента и причиной
       Check: `node -e 'const [,...w]=process.argv;const s={};let bad=0;for(const l of require("fs").readFileSync("docs/plans/refusal-sources-analysis.md","utf8").split("\n")){const c=l.split("|").map(x=>x.trim());const m=/^\x60([a-z-]+)\x60$/.exec(c[1]??"");if(!m||!/^\d+$/.test(c[3]??""))continue;if(c.length!==7||!c[2]||!c[4]||!c[5]||/^(иное|прочее|другое|разное|всё|все)$/i.test(c[2]))bad++;s[m[1]]=(s[m[1]]??0)+Number(c[3])}console.log(w.map(k=>k+" "+(s[k]??0)).join(" ")+" bad "+bad)' turn-exit-guard git-guard-draft-ready` → `turn-exit-guard 24 git-guard-draft-ready 3 bad 0`
    5. Каждая из семи разных проверок называет шумовой порог на ветку и то, что правит её задача
       Check: `set -o pipefail; grep -E '^\| [a-z-]+ \| [0-9]+ \| [0-9]+,[0-9]{2} \| [0-9]+,[0-9]{2} \| [^|]*[^ |][^|]* \|$' docs/plans/refusal-sources-analysis.md | cut -d'|' -f2 | sort -u | wc -l | tr -d ' '` → = 7
    6. Цели задач 2–4 по разбору показаны владельцу окном, его слово с датой записано в ход работы
       Check: `grep -cE '^- \*\*Цели задач 2–4:\*\* 2026-12-[0-9]{2}, окно .*«.+»' docs/tasks/RT-4181-refusal-analysis/progress.md` → = 1
- **Readiness sign:** у каждого отказа трёх источников окна до есть класс, а у класса — действие
  агента и причина; у каждой проверки — порог.
- **Verified by:** `grep -c 'Не разобрано' docs/plans/refusal-sources-analysis.md` — 0

### 3. Тексты и установка

- **Steps:**
    1. Спека называет три источника серии, ключи `--sources`, `--branches`, `--since`, `--until`, версию 2, имена превышения срока и сценарии SC-AK-2742…SC-AK-2746
       Check: `set -o pipefail; node tools/check-specs.mjs >/dev/null && grep -cE '^### SC-AK-274[2-6] ' docs/specs/agent-kit/refusal-line/scenarios.md` → = 5
    2. Дерево держит те же файлы, что пакет
       Check: `pnpm -s run agent-kit:check >/dev/null 2>&1 && test -f tools/refusal-sources.mjs` → exit 0
    3. Слово владельца о числе до 204 и вехе G 7,8 с датой записано в ход работы
       Check: `grep -cE '^- \*\*Веха G 7,8:\*\* 2026-12-[0-9]{2}, окно .*«.+»' docs/tasks/RT-4181-refusal-analysis/progress.md` → = 1
    4. План эпика называет новые числа источников, базу дня 2 версии 1, веху G 7,8 и RT-4181 в работе
       Check: `grep -cE '^\| дрейф плана \|.*\| 137 \| 10,54 \||^\| вход из передачи \|.*\| 40 \| 3,08 \||^\| всего \| \| 204 \| 15,69 \||База дня 2, версия 1|7,8 на ветку или меньше|RT-4181 — .*в работе' docs/plans/refusal-sources.md` → = 6
    5. В плане эпика нет старых чисел окна до и вехи
       Check: `grep -qE '14,85|\| 193 \||127, 39|больше 7,4|7,4 на ветку|unnamed. 11|4,85 на ветку' docs/plans/refusal-sources.md` → exit 1
    6. План серии называет число до дня 3 по новому определению, а старого не называет
       Check: `set -o pipefail; tr -s '\n ' ' ' < docs/plans/step-engine.md | grep -oE '1[45],[0-9]{2} на ветку' | paste -sd' ' -` → `15,69 на ветку`
- **Readiness sign:** тексты говорят то же, что код и разбор.
- **Verified by:** `node tools/check-specs.mjs` — расхождений нет

## Чего эта работа не делает

- Не правит хуки и правила трёх источников: это RT-4183, RT-4184 и RT-4182 по этому разбору.
- Не меняет отчёт серии: веху G он меряет командой `--sources` по своим веткам и своим суткам.
- Не разбирает отказы вне трёх источников, 4,00 на ветку, и сбой диспетчера 20.11.
- Не пересчитывает базу дня 2 по версии 2: колонка помечается версией 1.
- Число до снято на журналах машины владельца: другая машина их не повторит, логику команды
  проверяют собранные журналы набора.
