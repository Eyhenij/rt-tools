# План

**Task:** RT-4115 · **Branch:** RT-4115-session-entry-weight
**Путь:** полный · код пакета, хук, настройка агента и тексты дерева
**Spec:** `docs/specs/agent-kit/context-cost/spec.md`
**Behaviour:** changes
**Причина:** процесс держит сам агент, а машина только блокирует неверный вызов после факта; вход в сессию весит 36,6 тыс. знаков по измерителю, который не видит `CLAUDE.md` и половину хуков старта — слово владельца 09.12 «то что не нужно на текущем шаге не должно попадать в контекст агента», `docs/plans/step-engine.md`

## Точки

- **A:** строка «вес входа» `agent-kit metrics` — 36 639 знаков: описания правил и три хука старта. `CLAUDE.md` (13 729 байт), пять других хуков старта и настройку `skillOverrides` она не видит. Свежая сессия на одно слово ответа получает 58 560 токенов входа: `claude -p --output-format json`, 09.12, коммит разбора этой ветки.
- **Эта задача доводит до:** вход новой сессии ≤ 8 тыс. знаков по исправленному измерителю, и токены входа свежей сессии падают вместе с ним.
- **Признак:** `node dist/agent-kit/bin/agent-kit.js cost --json` → `entry.chars` ≤ 8 000 на коммите задачи без файла передачи; рядом база того же измерителя до урезания. Токены входа свежей сессии ≤ 53 160: база 58 560 минус 5 400 — половина ожидаемой разницы около 43 тыс. знаков, делённой на 4.
- **Milestone G of the epic:** вход в сессию ≤ 8 тыс. знаков — одна из четырёх цифр вехи G в `docs/plans/step-engine.md`.
- **Metric:** вес входа, знаки, вниз; база — выход шага 1.3 этого плана.

## Решение

| Part | What is chosen |
| --- | --- |
| Modules | `projects/agent-kit/src/lib/cost.ts:entryTexts` — собирает то, что сессия получает до первой правки: `CLAUDE.md` корня, список правил по `skillOverrides`, ответ диспетчера на старт; показывает `entryTexts`. `projects/agent-kit/src/lib/cost.ts:listedRule` — текст одного правила в списке по его значению настройки. `projects/agent-kit/src/lib/cost.ts:startOutput` — текст старта из ответа диспетчера. `projects/agent-kit/assets/hooks/turn-entry-load.sh` — карта хода в пределах `RT_START_MAP`, при нуле — путём |
| Dependencies | `cost.ts` берёт путь настройки из `hooks-map.ts:SETTINGS_PATH`, иначе путь записан бы дважды; `hooks-map.ts` не импортирует `cost.ts`; хук не зовёт TypeScript |
| Coupling | `projects/agent-kit/src/lib/cost.ts` исходящие 0 → 1, входящие 3 → 3; циклов нет; импортов мимо входа нет |
| Patterns | Таблица строк — `projects/agent-kit/src/lib/cost.ts:listedRule`, значения `on`, `name-only`, `user-invocable-only`, `off` дают текст строкой таблицы; отвергнута цепочка `if` по значению. Adapter — `projects/agent-kit/src/lib/cost.ts:startOutput`, JSON диспетчера превращается в текст старта; отвергнут запуск хуков по списку имён: список уже разошёлся с хуками на пять имён |
| Terms | «цена входа» остаётся словом спеки `context-cost` и получает три новые части; новых слов нет |
| Input | Из `.claude/settings.json` и `.claude/settings.local.json`: `skillOverrides` со значениями `on`, `name-only`, `user-invocable-only`, `off`, без ключа; сломанный JSON — отказ кодом 1. Из диспетчера: JSON с `additionalContext`, пустой ответ — ноль знаков. Из окружения хука: `RT_START_MAP` число, ноль, пусто, не число — как пусто. new: SC-AK-2535…SC-AK-2541; SC-AK-616 как образец; `projects/agent-kit/src/lib/cost.spec.ts`, `projects/agent-kit/tests/turn-entry-load.test.sh` |
| Bounds | Аргументы и коды `agent-kit cost` остаются, добавлен один отказ; строка «вес входа» в `metrics` называется так же; команда в сеть не ходит; потолок передачи 4 500 знаков не меняется; без `RT_START_MAP` хук печатает карту, как сегодня |
| Priority | точность над скоростью: число должно совпасть с тем, что получает сессия; вызов диспетчера стоит секунду |
| Budget | `projects/agent-kit/src/lib/cost.ts` до 280; `projects/agent-kit/src/lib/cost.spec.ts` плюс 80; `projects/agent-kit/assets/hooks/turn-entry-load.sh` плюс 10; `projects/agent-kit/tests/turn-entry-load.test.sh` плюс 30; new code files: 0; new dependencies: 0 |

## След задачи

| Что | Где |
| --- | --- |
| Спека цены контекста (правится) | `docs/specs/agent-kit/context-cost/` |
| Спека вывода старта (правится) | `docs/specs/agent-kit/start-output/` |
| Измеритель (правится) | `projects/agent-kit/src/lib/cost.ts` |
| Наборы измерителя (правится) | `projects/agent-kit/src/lib/cost.spec.ts` |
| Хук карты хода, источник (правится) | `projects/agent-kit/assets/hooks/turn-entry-load.sh` |
| Набор хука (правится) | `projects/agent-kit/tests/turn-entry-load.test.sh` |
| Хук карты хода, раскладка (правится) | `.claude/hooks/turn-entry-load.sh` |
| Настройка агента (правится) | `.claude/settings.json` |
| Вступление дерева (правится) | `CLAUDE.md` |
| Справочник команд дерева (правится) | `docs/COMMANDS.md` |
| План эпика (правится) | `docs/plans/step-engine.md` |
| Правило правки пакета | `.claude/skills/agent-kit-source/` |

## What counts as done

- `node dist/agent-kit/bin/agent-kit.js cost --json` на коммите задачи даёт `entry.chars` ≤ 8 000, а на коммите шага 1.3 — базу того же измерителя.
- Свежая сессия `claude -p` получает ≤ 53 160 токенов входа.
- Вопрос Q-3 спеки `context-cost` закрыт, сценарии SC-AK-2535…SC-AK-2541 стоят в спеках и наборах.

## Этапы

### 1. Измеритель видит весь вход

- **Steps:**
    1. `entryTexts` считает `CLAUDE.md`, ответ диспетчера на старт и список правил по `skillOverrides`, наборы несут SC-AK-2535…SC-AK-2539
       Check: `pnpm exec nx test @rt-tools/agent-kit --testFile=src/lib/cost.spec.ts >/dev/null 2>&1 && grep -c 'SC-AK-253[5-9]' projects/agent-kit/src/lib/cost.spec.ts` → `>= 5`
    2. Спека `context-cost` закрывает Q-3 и несёт сценарии SC-AK-2535…SC-AK-2539
       Check: `grep -c '^### SC-AK-253[5-9]' docs/specs/agent-kit/context-cost/scenarios.md` → `>= 5`
    3. База нового измерителя снята до урезания и записана в прогресс
       Check: `set -o pipefail; pnpm -s run build:agent-kit >/dev/null 2>&1 && node dist/agent-kit/bin/agent-kit.js cost --json | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>console.log(JSON.parse(s).entry.chars))'` → `>= 40000`
- **Readiness sign:** измеритель называет вход больше 40 тыс. знаков, а не 36 639.
- **Verified by:** `node dist/agent-kit/bin/agent-kit.js cost --json` — `entry.chars` не меньше 40 000.

### 2. Вход урезан

- **Steps:**
    1. Хук карты хода держит карту в пределах `RT_START_MAP`, при нуле даёт её путь; набор несёт SC-AK-2540 и SC-AK-2541
       Check: `bash projects/agent-kit/tests/turn-entry-load.test.sh >/dev/null 2>&1 && grep -c 'SC-AK-254[01]' projects/agent-kit/tests/turn-entry-load.test.sh` → `>= 2`
    2. Спека `start-output` называет `RT_START_MAP`, раскладка дерева чистая
       Check: `set -o pipefail; pnpm -s run agent-kit:sync >/dev/null 2>&1 && pnpm -s run agent-kit:check >/dev/null 2>&1 && grep -c 'RT_START_MAP' .claude/hooks/turn-entry-load.sh docs/specs/agent-kit/start-output/spec.md | awk -F: '$2>0{n++} END{print n+0}'` → `= 2`
    3. Настройка агента ставит `RT_START_MAP` в ноль и показывает каждое правило дерева одним именем
       Check: `node -e 'const fs=require("fs");const s=JSON.parse(fs.readFileSync(".claude/settings.json","utf8"));const o=s.skillOverrides||{};const all=fs.readdirSync(".claude/skills");const bad=all.filter(n=>o[n]!=="name-only");console.log(s.env&&s.env.RT_START_MAP==="0"&&bad.length===0?"ok":"red "+bad.length)'` → `ok`
    4. `CLAUDE.md` — короткое вступление, справочник команд — `docs/COMMANDS.md`
       Check: `set -o pipefail; test -f docs/COMMANDS.md && wc -c < CLAUDE.md | tr -d ' '` → `<= 1500`
    5. Вход по измерителю не больше 8 000 знаков
       Check: `set -o pipefail; pnpm -s run build:agent-kit >/dev/null 2>&1 && node dist/agent-kit/bin/agent-kit.js cost --json | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>console.log(JSON.parse(s).entry.chars))'` → `<= 8000`
- **Readiness sign:** измеритель называет вход не больше 8 000 знаков.
- **Verified by:** `node dist/agent-kit/bin/agent-kit.js cost --json` — `entry.chars` ≤ 8 000.

### 3. Измеритель сверен с настоящей сессией

- **Steps:**
    1. Свежая сессия получает не больше 53 160 токенов входа
       Check: `set -o pipefail; claude -p --output-format json 'Ответь одним словом: ок' | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const u=JSON.parse(s).usage||{};console.log((u.input_tokens||0)+(u.cache_creation_input_tokens||0)+(u.cache_read_input_tokens||0))})'` → `<= 53160`
    2. План эпика отмечает задачу 1 дня 1 номером RT-4115
       Check: `grep -c '^| 1 .*RT-4115' docs/plans/step-engine.md` → `>= 1`
- **Readiness sign:** токены входа свежей сессии упали вместе со знаками измерителя.
- **Verified by:** `claude -p --output-format json` — сумма токенов входа ≤ 53 160.

Сегодня проверки красные: 0 сценариев в наборах и спеке, вход 36 639 при пороге «≥ 40000», сценариев хука нет, `RT_START_MAP` нигде нет, `skillOverrides` нет, `CLAUDE.md` 13 729 байт, токенов 58 560. Обе сессии шага 3.1 идут без файла передачи этой ветки и с тем же набором серверов MCP; база снята на коммите разбора этой ветки.

## What this work does not do

- Правила шага в контекст не кладёт и шлюз правил не трогает — задача RT-4116.
- Пакет в npm не выпускает — задача RT-4117.
- Отказы по новому определению не считает — эпик дня 2.
