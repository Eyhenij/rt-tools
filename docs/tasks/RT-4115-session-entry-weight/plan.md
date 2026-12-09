# План

**Task:** RT-4115 · **Branch:** RT-4115-session-entry-weight
**Путь:** полный · код пакета, хук, тексты ролей, настройка агента и тексты дерева
**Spec:** `docs/specs/agent-kit/context-cost/spec.md`
**Behaviour:** changes
**Причина:** процесс держит сам агент, а машина только блокирует неверный вызов после факта; вход в сессию весит 36,6 тыс. знаков по измерителю, который не видит `CLAUDE.md`, половину хуков старта, описания ролей и команд — слово владельца 09.12 «то что не нужно на текущем шаге не должно попадать в контекст агента», `docs/plans/step-engine.md`

## Точки

- **A:** строка «вес входа» `agent-kit metrics` — 36 639 знаков: описания правил и три хука старта. `CLAUDE.md` (13 729 байт), пять других хуков старта, описания 14 ролей (3 226 знаков), 6 команд (820) и настройку `skillOverrides` она не видит. Свежая сессия получает 58 560 токенов входа: `claude -p --output-format json`, 09.12, сумма всех ходов.
- **Эта задача доводит до:** вход новой сессии ≤ 8 тыс. знаков по измерителю, который считает всё, что хост кладёт в сессию из дерева, и токены первого ответа свежей сессии падают вместе с ним.
- **Признак:** `node dist/agent-kit/bin/agent-kit.js cost --json` → `entry.chars` ≤ 8 000 и `entry.parts.start` > 0 на коммите задачи; база того же измерителя — в прогрессе. Токены первого ответа ≤ T, где T = база токенов − (база знаков − знаки после) / 8: половина разницы знаков, делённой на 4. Обе базы снимает шаг 1.3.
- **Milestone G of the epic:** вход в сессию ≤ 8 тыс. знаков — одна из четырёх цифр вехи G в `docs/plans/step-engine.md`.
- **Metric:** вес входа, знаки, вниз; база — выход шага 1.3 этого плана.

## Решение

| Part | What is chosen |
| --- | --- |
| Modules | `projects/agent-kit/src/lib/cost.ts:entryTexts` — части входа: `CLAUDE.md` корня, список правил и команд по `skillOverrides`, описания ролей, текст старта; показывает `entryTexts`. `projects/agent-kit/src/lib/cost.ts:listedRule` — текст одной строки списка по значению настройки. `projects/agent-kit/src/lib/entry-start.ts:startOutput` — запускает хуки старта и склеивает их вывод; читает процессы, не настройку. `projects/agent-kit/src/lib/start-ceilings.ts:startDeclaration` — место и потолок одного хука по строке `# rt-start: <место> <потолок>`, один разбор для проверки раскладки и для измерителя. `projects/agent-kit/src/lib/hooks-map.ts:SETTINGS_LOCAL_PATH` — путь местной настройки рядом с `SETTINGS_PATH`. `projects/agent-kit/assets/hooks/turn-entry-load.sh` — карта хода в пределах `RT_START_MAP`, при нуле — путём |
| Dependencies | `cost.ts` читает обе настройки через `hooks-map.ts:readSettings`, `SETTINGS_PATH` и `SETTINGS_LOCAL_PATH`, затем передаёт окружение в `startOutput` аргументом; `entry-start.ts` выбирает хуки разбором `hooks-map.ts:bindingsOf`, ставит их по месту и отсеивает по потолку разбором `start-ceilings.ts:startDeclaration` и склеивает их через `start-ceilings.ts:START_SEPARATOR` — третьего разбора объявлений нет; `hooks-map.ts` и `start-ceilings.ts` не импортируют ни `cost.ts`, ни `entry-start.ts`; хук не зовёт TypeScript |
| Coupling | `projects/agent-kit/src/lib/cost.ts` исходящие 0 → 2, входящие 3 → 3; `projects/agent-kit/src/lib/entry-start.ts` исходящие 2, входящие 1; `projects/agent-kit/src/lib/hooks-map.ts` исходящие 0 → 0, входящие плюс 2; `projects/agent-kit/src/lib/start-ceilings.ts` исходящие 0 → 0, входящие плюс 1; циклов нет; импортов мимо входа нет |
| Patterns | Таблица строк — `projects/agent-kit/src/lib/cost.ts:listedRule`; значения `on`, `name-only`, `user-invocable-only`, `off` дают текст строкой таблицы; dropped: цепочка `if` по значению. Adapter — `projects/agent-kit/src/lib/entry-start.ts:startOutput`; хуки с объявлением `# rt-start:` превращаются в текст старта в порядке их мест; dropped: запуск диспетчера — он отвечает только на вход с `source`, а на старте шлёт метрики в сеть. Dependency Inversion — `projects/agent-kit/src/lib/entry-start.ts:startOutput`; окружение приходит аргументом, и набор проверяет запуск без файла настройки |
| Terms | «цена входа» остаётся словом спеки `context-cost`, её части получают имена `claudeMd`, `rules`, `agents`, `start`; новых слов нет |
| Input | Настройки `.claude/settings.json` и `.claude/settings.local.json`, местная важнее по каждому ключу. `skillOverrides`: нет ключа, `on` или неизвестное значение — имя и описание; `name-only` — имя; `user-invocable-only`, `off` — ноль; сломанный JSON — отказ кодом 1. `env` обеих настроек уходит хукам старта. Хуки: только с `# rt-start:` и потолком больше нуля, у которых матчер строки `# rt-hook: SessionStart` пуст или как образец совпадает с `startup`, как его читает хост; ответ JSON `{"hookSpecificOutput":{"additionalContext":…}}` разворачивается до текста, простой текст берётся как есть, части склеиваются пустой строкой, как у диспетчера; вход `{"hook_event_name":"SessionStart","source":"startup","session_id":"cost","cwd":<корень>}`, окружение плюс `RT_KIT_TEST=1` и `RT_START_HANDOFF=0`; упавший хук — пустой текст; все пусты при объявленных хуках — отказ кодом 1. Нет `CLAUDE.md` — ноль. Роли `.claude/agents/*.md` — имя, описание и список инструментов, как их перечисляет хост; команды `.claude/commands/*.md`. Хук карты: `RT_START_MAP` число — карта в его пределах, ноль — путь, пусто или не число — как без переменной. new: SC-AK-2535 `CLAUDE.md`, SC-AK-2536 значения `skillOverrides`, SC-AK-2537 две настройки и сломанный JSON, SC-AK-2538 хуки старта, их вход, окружение, ответ JSON и текстом, хук с потолком ноль, пустой матчер и матчер без `startup`, SC-AK-2539 роли и команды, SC-AK-2540 части `--json` и строка `metrics`, SC-AK-2541…SC-AK-2543 `RT_START_MAP`; SC-AK-620 как образец, его набор получает хук, который пишет файл без `RT_KIT_TEST`; `projects/agent-kit/src/lib/cost.spec.ts`, `projects/agent-kit/tests/turn-entry-load.test.sh` |
| Bounds | Аргументы и коды `agent-kit cost` остаются, добавлен один отказ; строка «вес входа» в `metrics` называется так же и равна `entry.chars`; измеритель ничего не пишет и в сеть не ходит: хук отправки метрик объявляет потолок ноль и не запускается, `RT_KIT_TEST=1` останавливает отправку у любого другого, и `metrics` не замыкается на себя; описания ролей короче для каждого дерева, которое ставит пакет; потолок передачи 4 500 знаков в сессии не меняется; без `RT_START_MAP` хук печатает карту, как сегодня; `env` настройки доходит до хуков через хост, как сегодня `RT_START_RULES`; местные хуки `settings.local.json` вне дерева и не считаются — их вес записан в прогресс отдельным числом |
| Priority | точность над скоростью: число должно совпасть с тем, что получает сессия; запуск хуков стоит секунду |
| Budget | `projects/agent-kit/src/lib/cost.ts` до 290; `projects/agent-kit/src/lib/entry-start.ts` до 90; `projects/agent-kit/src/lib/hooks-map.ts` плюс 2; `projects/agent-kit/src/lib/start-ceilings.ts` плюс 8; `projects/agent-kit/src/lib/cost.spec.ts` плюс 150; `projects/agent-kit/assets/hooks/turn-entry-load.sh` плюс 10; `projects/agent-kit/tests/turn-entry-load.test.sh` плюс 45; new code files: 1; new dependencies: 0 |

## След задачи

| Что | Где |
| --- | --- |
| Спека цены контекста (правится) | `docs/specs/agent-kit/context-cost/` |
| Спека вывода старта (правится) | `docs/specs/agent-kit/start-output/` |
| Измеритель (правится) | `projects/agent-kit/src/lib/cost.ts` |
| Запуск хуков старта (новый) | `projects/agent-kit/src/lib/entry-start.ts` |
| Карта хуков, путь местной настройки (правится) | `projects/agent-kit/src/lib/hooks-map.ts` |
| Потолки старта, разбор объявления (правится) | `projects/agent-kit/src/lib/start-ceilings.ts` |
| Наборы измерителя (правится) | `projects/agent-kit/src/lib/cost.spec.ts` |
| Хук карты хода, источник (правится) | `projects/agent-kit/assets/hooks/turn-entry-load.sh` |
| Набор хука (правится) | `projects/agent-kit/tests/turn-entry-load.test.sh` |
| Тексты ролей, источник (правится) | `projects/agent-kit/assets/agents/` |
| Роль дерева (правится) | `.claude/agents/shame.md` |
| Раскладка хука и ролей (правится) | `.claude/hooks/turn-entry-load.sh`, `.claude/agents/` |
| Настройка агента (правится) | `.claude/settings.json` |
| Вступление дерева (правится) | `CLAUDE.md` |
| Справочник команд дерева (новый) | `docs/COMMANDS.md` |
| План эпика (правится) | `docs/plans/step-engine.md` |
| Правило правки пакета | `.claude/skills/agent-kit-source/` |

## What counts as done

- `node dist/agent-kit/bin/agent-kit.js cost --json` на коммите задачи даёт `entry.chars` ≤ 8 000 и `entry.parts.start` > 0; база того же измерителя записана в прогресс на шаге 1.3.
- Токены первого ответа свежей сессии ≤ T по формуле точки «Признак».
- Вопрос Q-3 спеки `context-cost` закрыт, сценарии SC-AK-2535…SC-AK-2543 стоят в спеках и наборах.

## Этапы

### 1. Измеритель видит весь вход

- **Steps:**
    1. `entryTexts` считает `CLAUDE.md`, правила и команды по `skillOverrides` обеих настроек, роли и вывод хуков старта; наборы несут SC-AK-2535…SC-AK-2540 и запись файла в SC-AK-620
       Check: `set -o pipefail; pnpm exec nx test @rt-tools/agent-kit --testFile=src/lib/cost.spec.ts >/dev/null 2>&1 && grep -oE 'SC-AK-(253[5-9]|2540)' projects/agent-kit/src/lib/cost.spec.ts | sort -u | wc -l | tr -d ' '` → `= 6`
    2. Спека `context-cost` закрывает Q-3 и несёт сценарии SC-AK-2535…SC-AK-2540
       Check: `set -o pipefail; grep -oE '^### SC-AK-(253[5-9]|2540)' docs/specs/agent-kit/context-cost/scenarios.md | sort -u | wc -l | tr -d ' '` → `= 6`
    3. База снята до урезания: знаки нового измерителя и токены первого ответа свежей сессии `RT_START_HANDOFF=0 claude -p --strict-mcp-config --output-format stream-json --verbose`, тем же вызовом, что в шаге 3.1; строка «База входа» и вес местных хуков записаны в прогресс
       Check: `node -e 'const p=require("fs").readFileSync("docs/tasks/RT-4115-session-entry-weight/progress.md","utf8");const b=p.match(/База входа:\*\* (\d+) знаков, (\d+) токенов первого ответа/);console.log(b&&+b[1]>=40000&&+b[2]>0?"ok":"red")'` → `ok`
- **Readiness sign:** измеритель называет вход больше 40 тыс. знаков, а не 36 639, и прогресс несёт обе базы.
- **Verified by:** строка «База входа» прогресса — знаков не меньше 40 000, токенов больше нуля.

### 2. Вход урезан

- **Steps:**
    1. Хук карты хода держит карту в пределах `RT_START_MAP`, при нуле даёт её путь; набор несёт SC-AK-2541…SC-AK-2543
       Check: `set -o pipefail; bash projects/agent-kit/tests/turn-entry-load.test.sh >/dev/null 2>&1 && grep -oE 'SC-AK-254[1-3]' projects/agent-kit/tests/turn-entry-load.test.sh | sort -u | wc -l | tr -d ' '` → `= 3`
    2. Описание каждой роли — пакета и дерева — не длиннее 100 знаков и называет случай, когда её зовут; раскладка пересобрана
       Check: `node -e 'const fs=require("fs");const d=".claude/agents";const l=fs.readdirSync(d).map(f=>(fs.readFileSync(d+"/"+f,"utf8").match(/^description:(.*(?:\n[ \t]+.*)*)/m)||[,""])[1].replace(/^\s*[>|][-+]?/,"").replace(/\s+/g," ").trim().length);console.log(Math.max(...l))'` → `<= 100`
    3. Спека `start-output` называет `RT_START_MAP`, спека `context-cost` — сценарии SC-AK-2541…SC-AK-2543; закоммиченная раскладка совпадает с пакетом
       Check: `set -o pipefail; pnpm -s run agent-kit:check >/dev/null 2>&1 && grep -l 'RT_START_MAP' .claude/hooks/turn-entry-load.sh docs/specs/agent-kit/start-output/spec.md | wc -l | tr -d ' '` → `= 2`
    4. Настройка агента ставит `RT_START_MAP` в ноль и показывает каждое правило и каждую команду дерева одним именем
       Check: `node -e 'const fs=require("fs");const s=JSON.parse(fs.readFileSync(".claude/settings.json","utf8"));const o=s.skillOverrides||{};const n=[...fs.readdirSync(".claude/skills"),...fs.readdirSync(".claude/commands").map(f=>f.replace(/\.md$/,""))];const bad=n.filter(k=>o[k]!=="name-only");console.log(s.env&&s.env.RT_START_MAP==="0"&&bad.length===0?"ok":"red "+bad.length)'` → `ok`
    5. `CLAUDE.md` — вступление до 1 500 байт с первым абзацем порядка старта; команды уходят в `docs/COMMANDS.md`; раздел, который уже стоит в правиле, спеке или `README.md` пакета, заменяется ссылкой туда
       Check: `set -o pipefail; bash tools/tests/start-order-line.test.sh >/dev/null 2>&1 && node -e 'const fs=require("fs");const c=fs.readFileSync("docs/COMMANDS.md","utf8");const k=["prisma:generate","check:all","check:ngdoctor","check:unused","check:kit-weight","session:time","role-output","role-yield","push-set-runs","serve:stand","storybook:ui-kit-v2","task:archive","graph:build","graph:rules","agent-kit:sync","agent-kit:check"].filter(x=>!c.includes(x));const n=fs.statSync("CLAUDE.md").size;console.log(n<=1500&&k.length===0?"ok":"red "+n+" "+k.join(","))'` → `ok`
    6. Вход по измерителю не больше 8 000 знаков, старт в нём не пуст; строка «Вход после урезания» записана в прогресс
       Check: `set -o pipefail; pnpm -s run build:agent-kit >/dev/null 2>&1 && node dist/agent-kit/bin/agent-kit.js cost --json | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const e=JSON.parse(s).entry;const p=e.parts||{};const a=require("fs").readFileSync("docs/tasks/RT-4115-session-entry-weight/progress.md","utf8").match(/Вход после урезания:\*\* (\d+) знаков/);console.log(e.chars<=8000&&p.start>0&&p.claudeMd>0&&p.rules>0&&p.agents>0&&a&&Math.abs(+a[1]-e.chars)<=200?"ok":"red "+e.chars)})'` → `ok`
- **Readiness sign:** измеритель называет вход не больше 8 000 знаков, и ни одна часть входа не пуста.
- **Verified by:** `node dist/agent-kit/bin/agent-kit.js cost --json` — `entry.chars` ≤ 8 000, `entry.parts.start` > 0.
- **Если шаг 6 красный:** дальше режутся, по порядку, словарь старта до пути и `CLAUDE.md` до 1 000 байт; решение и числа — в прогресс, правка плана — новым окном.

### 3. Измеритель сверен с настоящей сессией

- **Steps:**
    1. Токены первого ответа свежей сессии не больше T из строк «База входа» и «Вход после урезания»
       Check: `set -o pipefail; RT_START_HANDOFF=0 claude -p --strict-mcp-config --output-format stream-json --verbose 'Ответь одним словом: ок' | node -e 'const fs=require("fs");let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const m=s.split("\n").filter(Boolean).map(l=>JSON.parse(l)).find(o=>o.type==="assistant");const u=m.message.usage;const t=u.input_tokens+(u.cache_creation_input_tokens||0)+(u.cache_read_input_tokens||0);const p=fs.readFileSync("docs/tasks/RT-4115-session-entry-weight/progress.md","utf8");const b=p.match(/База входа:\*\* (\d+) знаков, (\d+) токенов/);const a=p.match(/Вход после урезания:\*\* (\d+) знаков/);const lim=+b[2]-(+b[1]-+a[1])/8;console.log(t<=lim?"ok":"red "+t+" > "+lim)})'` → `ok`
    2. План эпика отмечает задачу 1 дня 1 номером RT-4115
       Check: `grep -c '^| 1 .*RT-4115' docs/plans/step-engine.md` → `>= 1`
- **Readiness sign:** токены первого ответа упали вместе со знаками измерителя.
- **Verified by:** первый ответ `claude -p --strict-mcp-config` — токенов входа не больше T.

Сегодня проверки красные: 0 сценариев в наборах и спеке, строки «База входа» нет, сценариев хука нет, самое длинное описание роли 297 знаков, `RT_START_MAP` и `skillOverrides` нигде нет, `CLAUDE.md` 13 729 байт и `docs/COMMANDS.md` нет, `entry.parts` нет, строки «Вход после урезания» нет. Токены первого ответа не меняются от запуска к запуску одного коммита — 58 560 и 58 563 в двух сессиях 09.12, — поэтому база и шаг 3.1 берут один запуск, а не медиану трёх. Строка «Вход после урезания» сверяется с измерителем с допуском 200 знаков: раздел «Where we stand» прогресса входит в старт и меняется с каждой отметкой шага, а на T допуск влияет на 25 токенов. Обе сессии идут с `RT_START_HANDOFF=0`: передача в прогрессе меняется между шагами 1.3 и 3.1, и без этого разница токенов мерила бы её. Один раз проверок стоит одну платную сессию шага 3.1 и две сборки пакета — в `agent-kit:check` шага 2.3 и в шаге 2.6.

## What this work does not do

- Правила шага в контекст не кладёт и шлюз правил не трогает — задача RT-4116; до неё правила видны только по имени, и нужное правило по-прежнему требует шлюз.
- Пакет в npm не выпускает — задача RT-4117.
- Отказы стражей до и после не сравнивает: база отказов на 17 ветках — эпик дня 2, и она включает эту ветку; карта хода остаётся доступной по пути.
- Местные хуки старта из `settings.local.json` не урезает: они вне дерева.
