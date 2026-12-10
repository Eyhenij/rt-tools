# План

**Task:** RT-4116 · **Branch:** RT-4116-step-rules-injected
**Путь:** полный · около 300 строк · шлюз правил и движок процесса в пакете правил
**Spec:** `docs/specs/agent-kit/rule-gate-start/spec.md`
**Behaviour:** changes
**Причина:** агент сам решает, какие правила загрузить на шаге, и узнаёт о промахе от отказа шлюза — слово владельца «исключить спотыкания агента из-за того что он не загрузил все необходимые правила»

## Точки

- **A:** на ветке задачи первый вызов сессии отбит, и после каждого сжатия тоже: агент грузит два правила сам и повторяет вызов. Паттерн и правила шага он грузит, только если вспомнит.
- **Эта задача доводит до:** правила начала и правила измеренного шага приходят сами, с первым вызовом. Сменился шаг — приходят только новые. Отказ остаётся запасным: его получает правка файла и команда, которой нужно правило области, пока правил начала нет, и отказ сам несёт их тексты.
- **Отменяет:** выбор владельца декабря «шлюз отказывает и называет правила» — по слову владельца 09.12 «должны загружаться автоматом».
- **Признак:** `bash projects/agent-kit/tests/skill-gate-step.test.sh` → `0 провалов`; сегодня набора нет. На живом дереве первый вызов новой сессии на ветке задачи проходит и несёт тексты `task-flow` и `task-delivery-loop`; сегодня он отбит.
- **Веха G эпика:** отказов ≤ 5 на сессию; эта задача снимает отказ первого вызова и после каждого сжатия. Признак трёх новых сессий снимает RT-4117 в день выпуска.
- **Метрика:** отказы шлюза правил на сессию: вниз, база 1,06 на 09.12.

## След задачи

| Что | Где |
| --- | --- |
| Вложение правил шага (правится) | `projects/agent-kit/assets/hooks/skill-gate-step.sh`, `.claude/hooks/skill-gate-step.sh` |
| Шлюз правил (правится) | `projects/agent-kit/assets/hooks/skill-gate.sh`, `projects/agent-kit/assets/hooks/skill-gate-start.sh`, `.claude/hooks/skill-gate.sh`, `.claude/hooks/skill-gate-start.sh` |
| Тексты старта и сжатия (правится) | `projects/agent-kit/assets/hooks/skill-gate-rearm.sh`, `projects/agent-kit/assets/hooks/start-order.sh`, `projects/agent-kit/assets/hooks/handoff-write.sh`, `.claude/hooks/skill-gate-rearm.sh`, `.claude/hooks/start-order.sh`, `.claude/hooks/handoff-write.sh`, `CLAUDE.md` |
| Карта шагов и её чтение (правится) | `projects/agent-kit/assets/task-flow/flow.js`, `projects/agent-kit/assets/checks/flow-model.mjs`, `projects/agent-kit/assets/checks/task-flow-script.mjs`, `tools/task-flow/flow.js`, `tools/flow-model.mjs`, `tools/task-flow-script.mjs` |
| Таблица решений (правится) | `projects/agent-kit/assets/checks/decision-table.json`, `tools/decision-table.json` |
| Отчёт (правится) | `tools/session-time-rules.mjs`, `tools/session-time.mjs` |
| Наборы (правится) | `projects/agent-kit/tests/skill-gate-step.test.sh`, `projects/agent-kit/tests/skill-gate-start.test.sh`, `projects/agent-kit/tests/skill-gate-rearm.test.sh`, `projects/agent-kit/tests/start-output.test.sh`, `projects/agent-kit/tests/handoff-write.test.sh`, `projects/agent-kit/tests/dispatch.test.sh`, `projects/agent-kit/tests/flow-language.test.sh`, `tools/tests/session-time-rules.test.sh` |
| Спеки (правится) | `docs/specs/agent-kit/rule-gate-start/spec.md`, `docs/specs/agent-kit/rule-gate-start/scenarios.md`, `docs/specs/agent-kit/rule-gate-start/implementation.md`, `docs/specs/agent-kit/start-output/spec.md`, `docs/specs/agent-kit/start-output/scenarios.md`, `docs/specs/agent-kit/start-output/implementation.md`, `docs/specs/agent-kit/turn-guards/flow-script/language/spec.md`, `docs/specs/agent-kit/turn-guards/flow-script/language/scenarios.md`, `docs/specs/agent-kit/turn-guards/flow-script/language/implementation.md`, `docs/specs/agent-kit/decision-table/spec.md` |
| План эпика (правится) | `docs/plans/step-engine.md` |
| Вложение области, образец | `docs/specs/agent-kit/rule-gate-delivery/spec.md` |

## Решение

| Часть | Что выбрано |
| --- | --- |
| Модули | `projects/agent-kit/assets/hooks/skill-gate-step.sh:rt_step_missing` — правила шага, которых нет в записи сессии; `projects/agent-kit/assets/hooks/skill-gate-step.sh:rt_step_answer` — ответ, который несёт их тексты в пределе хоста; `projects/agent-kit/assets/hooks/skill-gate-start.sh:rt_gate_start` — решает, отказ это или вложение; `projects/agent-kit/assets/checks/task-flow-script.mjs:rulesLines` — шаг и его правила строками; `projects/agent-kit/assets/checks/flow-model.mjs:buildModel` (вызовы не меняются) — проверяет поле `rules`; `tools/session-time-rules.mjs:rulesOf` — считает вложение загрузкой |
| Зависимости | шлюз подключает `skill-gate-start.sh`, тот — `skill-gate-step.sh`; `skill-gate-step.sh` спрашивает движок командой `rules` и не знает состояний; движок о хуках не знает |
| Зацепление | `projects/agent-kit/assets/hooks/skill-gate-step.sh` исходящих 0 → 2; `projects/agent-kit/assets/hooks/skill-gate-start.sh` исходящих 3 → 4; `projects/agent-kit/assets/hooks/skill-gate.sh` исходящих 8 → 8; `projects/agent-kit/assets/checks/flow-model.mjs` исходящих 4 → 4; `projects/agent-kit/assets/checks/task-flow-script.mjs` исходящих 16 → 16; `tools/session-time-rules.mjs` исходящих 0 → 0; циклов нет; импортов мимо входа нет |
| Паттерны | Information Expert — `projects/agent-kit/assets/checks/task-flow-script.mjs:rulesLines`: правила шага знает описание процесса, и хук не держит второй карты; отброшено: список в хуке. Pure Fabrication — `projects/agent-kit/assets/hooks/skill-gate-step.sh:rt_step_answer`: шлюз занимает 499 строк из 500, вложение шага получает свой файл; отброшено: дописать в шлюз |
| Термины | правила шага — паттерн измеренного шага и имена его поля `rules`; правила начала — прежний термин `docs/specs/agent-kit/rule-gate-start/spec.md`; оба стоят в его разделе терминов |
| Данные | вызов инструмента: первый, после сжатия, после смены шага, правка, команда с областью и без неё; движка нет или он сломан — приходят одни правила начала; правило длиннее предела — отказ зовёт его прочитать. new: SC-AK-2579…SC-AK-2588; `projects/agent-kit/tests/skill-gate-step.test.sh`, `projects/agent-kit/tests/flow-language.test.sh` |
| Границы | не меняются: вложение правила области, снятие записи после сжатия, вызовы ролей, главная ветка, вызов без сессии; дерево без движка получает прежние правила начала; описание процесса без поля `rules` читается, как прежде |
| Приоритет | надёжность выше скорости: сомнение в шаге даёт одни правила начала, а не пустой ответ; вызов без смены шага не зовёт движок |
| Бюджет | `projects/agent-kit/assets/hooks/skill-gate-step.sh` до 150 строк; `projects/agent-kit/assets/hooks/skill-gate-start.sh` плюс 25; `projects/agent-kit/assets/hooks/skill-gate.sh` плюс 1; `projects/agent-kit/assets/task-flow/flow.js` плюс 12; `projects/agent-kit/assets/checks/flow-model.mjs` плюс 6; `projects/agent-kit/assets/checks/task-flow-script.mjs` плюс 16; `tools/session-time-rules.mjs` плюс 55; `tools/session-time.mjs` плюс 4; новых файлов кода: 1; новых зависимостей: 0 |

Карта «шаг → правила» поверх паттерна шага; у прочих шагов поле пусто:

| Шаг | Правила |
| --- | --- |
| `просьба-не-разобрана` | `code-design`, `code-design-choose` |
| `эпик-заведён`, `задачи-эпика-кончились` | `epic-flow` |
| `разбор-закрыт` | `spec-driven` |
| `задача-взята` | `task-flow-plan`, `code-design`, `code-design-choose` |
| `замысел-записан`, `этап-идёт` | `task-flow-plan` |
| `папка-разобрана` | `git-workflow-hosting`, `git-workflow-pr-body` |
| `работа-отдана` | `task-flow-handover` |

## Этапы

### 1. Движок называет правила шага

- **Steps:**
    1. Поле `rules` стоит у шагов описания, и `buildModel` отказывает в поле, которое не список имён
       Check: `set -o pipefail; grep -q 'SC-AK-2587' projects/agent-kit/tests/flow-language.test.sh && bash projects/agent-kit/tests/flow-language.test.sh 2>/dev/null | tail -1` → `/ok, 0 провалов$/`
    2. Команда `rules` печатает ключ шага, его паттерн и правила
       Check: `set -o pipefail; node tools/task-flow-script.mjs rules | head -1 | grep -cE '^[a-zA-Z]+$'` → = 1
- **Readiness sign:** движок отвечает, какие правила нужны измеренному шагу.
- **Verified by:** `bash projects/agent-kit/tests/flow-language.test.sh` — в последней строке `0 провалов`

### 2. Правила шага приходят сами

- **Steps:**
    1. Первый вызов проходит и несёт правила начала и шага, остаток приходит следующим вызовом, смена шага приносит только новые
       Check: `set -o pipefail; bash projects/agent-kit/tests/skill-gate-step.test.sh 2>/dev/null | tail -1` → `/ok, 0 провалов$/`
    2. Отказ остаётся правке и команде с областью и несёт тексты правил начала
       Check: `set -o pipefail; grep -q 'SC-AK-2583' projects/agent-kit/tests/skill-gate-start.test.sh && bash projects/agent-kit/tests/skill-gate-start.test.sh 2>/dev/null | tail -1` → `/ok, 0 провалов$/`
    3. Тексты старта, сжатия и `CLAUDE.md` больше не велят грузить правила начала самому
       Check: `! grep -lE 'first call is refused|refuses the first call|before any other call: load|first action of the session' CLAUDE.md projects/agent-kit/assets/hooks/*.sh .claude/hooks/*.sh` → exit 0
    4. Наборы соседей держат новые тексты: перезарядка, вход, передача, диспетчер
       Check: `set -o pipefail; grep -q 'come by themselves' projects/agent-kit/tests/start-output.test.sh && for s in skill-gate-rearm start-output handoff-write dispatch; do bash projects/agent-kit/tests/$s.test.sh 2>/dev/null | tail -1; done | grep -c ' 0 провалов'` → = 4
    5. Раскладка дерева совпадает с пакетом
       Check: `pnpm -s run agent-kit:check >/dev/null 2>&1 && test -f .claude/hooks/skill-gate-step.sh` → exit 0
- **Readiness sign:** первый вызов новой сессии на ветке задачи проходит и несёт правила.
- **Verified by:** `bash projects/agent-kit/tests/skill-gate-step.test.sh && bash projects/agent-kit/tests/skill-gate-start.test.sh` — в последних строках `0 провалов`

### 3. Отчёт и тексты

- **Steps:**
    1. `session:time --rules` считает вложение загрузкой и печатает строки вложений: сколько, знаков, в скольких стартах правила шага пришли до первой правки
       Check: `set -o pipefail; grep -q 'вложени' tools/tests/session-time-rules.test.sh && bash tools/tests/session-time-rules.test.sh 2>/dev/null | tail -1` → `/ok, 0 failures$/`
    2. Спека шлюза говорит о вложении, держит сценарии SC-AK-2579…SC-AK-2586 и называет отменённый выбор декабря
       Check: `set -o pipefail; node tools/check-specs.mjs >/dev/null && awk '/^## Decisions/{on=1;next} /^## /{on=0} on' docs/specs/agent-kit/rule-gate-start/spec.md | grep -c 'cancels the choice of December'` → = 1
    3. План эпика называет RT-4141 влитой, RT-4116 в работе, и говорит, что правила приходят с вызовом
       Check: `grep -cE 'RT-4141 .*влито|RT-4116 .*в работе|правила шага приходят с первым вызовом' docs/plans/step-engine.md` → = 3
- **Readiness sign:** отчёт показывает вложения, тексты говорят то же, что код.
- **Verified by:** `bash tools/tests/session-time-rules.test.sh` — в последней строке `0 failures`

## Чего эта работа не делает

- Не выпускает пакет: RT-4117.
- Не снимает отказ шлюза на правило области, которое не влезло в предел: его берёт день 3.
- Не правит находки разбора RT-4141: они ждут слова владельца.
