# RT-3965 — Правила начала загружаются в начале сессии и после сжатия

Задача RT-3965, запись от 2026-12-06. Прежний адрес: `docs/tasks/RT-3965-start-context-rules-load/`.

## Шапка разбора

Записи приёмника, с которых начата работа:

- `2026-12-05-session-from-handover-skipped-task-flow-rules.md`
- `2026-12-05-session-lost-task-flow-asked-owner-what-to-do.md`

## Просьба владельца

> сейчас есть проблема что агенты не грузят task flow, инциденты должны быть записаны в приёмнике - собери всю инфу оттуда и из логов всех сессий которые у тебя есть и найди причину почему task flow не грузится и агенты не работают по нему

На вопрос «Завести задачу на исправление вывода хуков старта и гейта правил?» с вариантами «Да,
заведи задачу» и «Пока нет» владелец ответил:

> Да, заведи задачу

## Что уже говорят правила

- `task-delivery-loop`: «The skill is loaded as the first action of work on a task».
- `task-flow-resume`, раздел о входе из передачи: правило и паттерн загружаются первым ходом.
- Ни одна проверка этого не держит: требование записано только в тексте правила.

**Спек:** `docs/specs/agent-kit/proposed/start-context-rules-load/spec.md`

**Tasks of the grill:** 1

## Вопросы и ответы

**Одна задача на оба исправления или две?** Варианты: «Одна задача (Recommended)», «Две задачи».
«Одна задача (Recommended)»

**Что сделать со словарём в выводе хуков старта?** Варианты: «Давать ссылкой (Recommended)»,
«Оставить, сдвинуть в конец».
«Давать ссылкой (Recommended)»

**На каких вызовах гейт требует `task-delivery-loop` и `task-flow` на ветке задачи?** Варианты: «На
любом первом вызове (Recommended)», «Только вопросы, роли, движок».
«На любом первом вызове (Recommended)»

**Что не входит в задачу?** Варианты: «Остальные записи приёмника (Recommended)», «Включить
task-flow-owner».
«Остальные записи приёмника (Recommended)»

## Решения разбора

Владелец два раза подряд выбрал рекомендованный вариант, поэтому остальные вопросы закрыты
допущением.

- **Меняется поведение пакета `@rt-tools/agent-kit`, приложения не меняются.** Правятся хуки начала
  сессии, гейт правил и их раскладка в дереве. Договорённость пишется в спеки пакета: о входе в ход
  есть `docs/specs/agent-kit/turn-entry/`, о гейте правил `docs/specs/agent-kit/rule-gate/`, о весе
  входа `docs/specs/agent-kit/context-cost/`. Отклонено: работа без договорённости, потому что гейт
  и вывод хуков меняют то, что видит каждая сессия каждого дерева с пакетом.
- **Закон не правится, правила и хуки пакета правятся.** Закон `work-conduct` уже требует нужное.
  Отклонено: правка закона, потому что промах в исполнении, а не в требовании.
- **Признак закрытия — замер.** Вывод хуков начала укладывается в предел харнесса и приходит
  агенту целиком. Первая строка вывода велит загрузить `task-delivery-loop` и `task-flow`. На ветке
  задачи гейт отказывает первому вызову любого инструмента без этих правил, и после сжатия
  контекста отказывает снова. Каждый пункт проверяется сценарием хука.
- **Образца нет.** Ближайший приём уже есть в дереве: `skill-gate-rearm.sh` снимает отметки после
  сжатия.

### Решения после проверки договорённости ролью `spec-critic`

Владелец четыре раза подряд взял рекомендованный вариант, поэтому вопросы критика закрыты
допущениями. Меню получил только вопрос, который допущение не закрывает: о слове «целиком».

- **Гейт кладёт оба правила в первый вызов и пропускает его, а не отказывает.** Владелец выбрал
  «на любом первом вызове», а не «отказ». Оба правила вместе занимают около 8,4 КБ и помещаются в
  предел доставки. Отклонено: отказ, потому что он тратит ход в каждой сессии.
- **Вызовы внутри роли не судятся требованием начала.** Роль получает задание от главной сессии и
  не ведёт задачу. Отклонено: требование и в ролях, потому что тогда каждая роль на ветке задачи
  тратит около 8 КБ или упирается в отказ.
- **Ветка задачи — любая ветка, кроме главной.** Главная определяется так же, как в остальных
  гардах пакета. Отклонено: ветки только с номером задачи, потому что ветка эпика — тоже работа по
  `task-flow`.
- **Словарь — путь, раздел «Так не пишем» и путь к таблицам русских имён.** Так ответил владелец:
  «Давать ссылкой». Таблицы читаются файлом перед текстом владельцу.
- **Предел доставки правил остаётся 10 000 символов.** Запас берёт только вывод начала сессии.
  Предел измеряется пробным хуком на тексте с кириллицей.
- **Требование начала никогда не отказывает** загрузке правила, снятию своего фона, записи
  progress и передачи и выходам диспетчера.
- **`task-delivery-loop` в требование добавляет само дерево** своей картой гейта. Пакет называет
  только `task-flow`. Отклонено: имя правила дерева в коде пакета, потому что это нарушает границу
  пакета.

**Что делать, когда вывод начала не влезает в предел?** Варианты: «Приказ и „Где мы“ целиком
(Recommended)», «Всё целиком, несколько порций».
«Приказ и «Где мы» целиком (Recommended)»

Отсюда признак закрытия уточнён. Целиком приходят приказ загрузить правила, раздел «Где мы» из
progress и карта хода. План, полный progress и передача приходят путями.

### Второй круг `spec-critic`

**Как гейт ведёт себя на первом вызове на ветке задачи?** Варианты: «Отказ с именами правил
(Recommended)», «Доставка в первый вызов». Владелец ответил своим текстом:

> Как это решается в других подобных продуктах? Какие есть инструменты и возможности у агентов и у клод кода?

**Как давать передачу при старте?** Варианты: «Текстом, путём при переполнении (Recommended)»,
«Всегда путём, закон правится». Владелец ответил своим текстом:

> Сейчас настроен автокомпакт, передачу и таск флоу нужно грузить сразу после автокомпакта, а составлять передачу непосредственно перед автокомпактом

В дереве сейчас: `CLAUDE_AUTOCOMPACT_PCT_OVERRIDE=50`, `RT_WINDOW_STOP_PCT=50`; передачу перед
сжатием пишет хук `handoff-write.sh` (`PreCompact`), после сжатия её подаёт `turn-entry-load.sh`.

Справка по Claude Code (страницы hooks, memory, skills, context-window): предел 10 000 символов
действует на строку каждого хука отдельно; наш диспетчер склеивает хуки начала в одну строку около
31 000 символов. `CLAUDE.md` корня перечитывается после каждого сжатия. `PreCompact` (`auto`)
своим выводом задаёт указания итогу сжатия. Причина отказа `deny` показывается на любом
инструменте.

**Направление договорённости.** Вопрос: PreCompact пишет передачу и велит итогу сжатия включить её
и приказ; хук начала укладывается в 10 000 символов; гейт на первом вызове отказывает и называет оба
правила. Добавлять ли строку приказа в `CLAUDE.md`? Варианты: «Да, с строкой в CLAUDE.md
(Recommended)», «Без правки CLAUDE.md».
«Да, с строкой в CLAUDE.md (Recommended)»

Это ответ владельца и на вопрос «отказ или доставка»: гейт отказывает и называет правила. Решение
«гейт кладёт правила в первый вызов» выше отменено.

### Третий круг `spec-critic`

**Что делать, если «Где мы» перерастёт предел?** Варианты: «Потолок и путь, самое важное первым
(Recommended)», «Всегда целиком».
«Потолок и путь, самое важное первым (Recommended)»

Остальные находки закрыты допущениями:

- **Список вызовов, которым требование начала не отказывает, — список снятия фона из гарда остановки
  владельца, одной общей функцией.** Иначе под остановкой владельца фон не снять.
- **Одна объявленная точка для `RT_START_RULES`, `RT_TASK_FLOW_RULE` и `RT_MAIN_BRANCH`**, которую
  читают и гейт, и хук приказа.
- **Влияние вывода `PreCompact` на итог сжатия меряется живым замером в плане.** Если харнесс его
  не учитывает, остаются строка в `CLAUDE.md` и вывод начала.
- **Незаписываемая отметка не снимает требование молча.** Вызов пропускается, а в выводе начала и в
  наблюдениях появляется строка о сбое.

## Что осталось неясным

- Точный предел харнесса на вывод хука. Он измеряется в задаче: длина, при которой вывод перестаёт
  уходить в файл. Работу это не держит.

## Решения по ходу

- **Файл добавлен:** `docs/specs/agent-kit/proposed/start-context-rules-load/spec.md` — договорённость
  задачи, закоммичена до плана в состоянии «договорённость-записана»; план называет её строкой
  «Draft» и папку строкой «Specs (правится)».
- **Файл добавлен:** `docs/specs/agent-kit/proposed/start-context-rules-load/scenarios.md` — сценарии
  той же договорённости, `SC-AK-2331`…`SC-AK-2390`.
- **Файл добавлен:** `docs/specs/agent-kit/proposed/start-context-rules-load/implementation.md` — привязка
  той же договорённости к коду пакета.
- **Файл добавлен:** `projects/agent-kit/src/lib/commands.ts` — команда `sync` печатает отказ раскладки
  по сумме потолков старта функцией `layoutRefusal`; без неё `planSync` отказывал бы молча. Этап 8.
- **Файл добавлен:** `projects/agent-kit/tests/hooks-kind.test.sh` — новый хук `start-order.sh` не
  читает ввод, и набор вида хуков знает его в списке `NO_INPUT`. Этап 8.
- **Файл добавлен:** `projects/agent-kit/src/lib/commands.spec.ts` — сверка `sync --check` называет
  сумму потолков старта и предел: находка `goal-critic` на чтении ревизии. Этап 8.
- **Файл добавлен:** `docs/specs/agent-kit/start-output/spec.md` — подобласть, которую создаёт шаг 13.1;
  план называет её папкой в строке «Specs (правится)».
- **Файл добавлен:** `docs/specs/agent-kit/start-output/scenarios.md` — сценарии той же подобласти, шаг 13.1.
- **Файл добавлен:** `docs/specs/agent-kit/start-output/implementation.md` — привязка той же подобласти, шаг 13.1.
- **Файл добавлен:** `docs/specs/agent-kit/rule-gate-start/spec.md` — подобласть, которую создаёт шаг 13.2.
- **Файл добавлен:** `docs/specs/agent-kit/rule-gate-start/scenarios.md` — сценарии той же подобласти, шаг 13.2.
- **Файл добавлен:** `docs/specs/agent-kit/rule-gate-start/implementation.md` — привязка той же подобласти, шаг 13.2.
- **Файл добавлен:** `docs/specs/agent-kit/delivery-tree/spec.md` — шаг 13.4: главная ветка из окружения и профиля.
- **Файл добавлен:** `docs/specs/agent-kit/delivery-tree/implementation.md` — шаг 13.4, привязка той же статьи.
- **Файл добавлен:** `docs/specs/agent-kit/turn-entry/spec.md` — шаг 13.4: передача текстом в потолке и путём сверх него.
- **Файл добавлен:** `docs/specs/agent-kit/turn-entry/scenarios.md` — шаг 13.4, сценарии той же статьи.
- **Файл добавлен:** `docs/specs/agent-kit/turn-entry/implementation.md` — шаг 13.4, привязка той же статьи.
- **Файл добавлен:** `docs/specs/agent-kit/turn-guards/spec.md` — шаг 13.4: гард входа из передачи читает одну запись правил.
- **Файл добавлен:** `docs/specs/agent-kit/turn-guards/implementation.md` — шаг 13.4, привязка той же статьи.
- **Файл добавлен:** `docs/specs/agent-kit/guards/spec.md` — шаг 13.4: «Где стоим» в потолке, список снятия фона.
- **Файл добавлен:** `docs/specs/agent-kit/guards/scenarios.md` — шаг 13.4, сценарии SC-AK-909 и SC-AK-722.
- **Файл добавлен:** `docs/specs/agent-kit/laws/spec.md` — шаг 13.4: индекс законов в потолке, сверх него путём.
- **Файл добавлен:** `docs/specs/agent-kit/laws/scenarios.md` — шаг 13.4, сценарий SC-AK-1005.
- **Файл добавлен:** `docs/specs/agent-kit/texts/spec.md` — шаг 13.4: словарь больше не идёт в контекст целиком.
- **Файл добавлен:** `docs/specs/agent-kit/texts/scenarios.md` — шаг 13.4, сценарии той же статьи.
- **Файл добавлен:** `docs/specs/agent-kit/texts/implementation.md` — шаг 13.4, привязка той же статьи.
- **Файл добавлен:** `docs/specs/agent-kit/context-cost/spec.md` — шаг 13.4: счёт каждого хука старта открытым вопросом.
- **Файл добавлен:** `docs/specs/agent-kit/rule-gate/spec.md` — шаг 13.4: гейт судит любой инструмент на ветке задачи.
- **Файл добавлен:** `docs/specs/agent-kit/rule-gate/scenarios.md` — шаг 13.4: строка перезарядки, SC-AK-1224.
- **Файл добавлен:** `docs/specs/agent-kit/rule-gate/implementation.md` — шаг 13.4, привязка той же статьи.
- **Файл добавлен:** `docs/specs/agent-kit/rule-gate-delivery/spec.md` — шаг 13.4: причина отказа `start`.
- **Файл добавлен:** `docs/specs/agent-kit/rule-gate-delivery/implementation.md` — шаг 13.4, привязка той же статьи.
- **Файл добавлен:** `docs/specs/agent-kit/dispatch/spec.md` — шаг 13.4: место ветвей старта, простой текст перед сжатием.
- **Файл добавлен:** `docs/specs/agent-kit/dispatch/implementation.md` — шаг 13.4, привязка той же статьи.
- **Файл добавлен:** `docs/specs/agent-kit/decision-table/spec.md` — шаг 13.5: строка хука приказа.
- **Файл добавлен:** `docs/specs/agent-kit/spec.md` — шаги 13.1 и 13.2: домен называет две новые подобласти.
- **Файл добавлен:** `docs/specs/agent-kit/scenarios.md` — шаги 13.1 и 13.2: указатель сценариев домена.
- **Файл добавлен:** `projects/agent-kit/assets/checks/decision-table.mjs` — пробы строк гейта правил
  ставят копию пробы главной веткой: требование начала отказывало им раньше правила области, и сверка
  таблицы (SC-AK-1563) краснела на 31 строке. Требование начала держит свой набор. Этап 9.
- **Файл добавлен:** `projects/agent-kit/assets/checks/plan-run.mjs` — предел канонического прогона
  плана `PLAN_RUN_LIMIT_MS` поднят со 150 000 до 170 000 мс, ниже 180 с, после которых хост уводит
  вызов в фон. Холодный прогон этого плана — 151,7 с: фаза наборов строки «Input» одна занимает около
  85 с. Слово владельца 06.12: «Меняй план в текущей задаче и включи эту правку прямо в текущую задачу».
- **Файл добавлен:** `tools/plan-run.mjs` — разложенная копия того же предела.
- **Файл добавлен:** `projects/agent-kit/assets/pitfalls/task-flow-plan.md` — текст пакета называет
  предел прогона: «под 150 с» становится «под 170 с».
- **Файл добавлен:** `.claude/skills/task-flow-plan/pitfalls.md` — разложенная копия того же текста.
- **Решение: набор строки приказа дерева идёт под SC-AK-2357, а SC-AK-2386 остаётся живой проверке
  этапа 12, как назначает строка Input плана.** Шаг 11.5 читает число случаев, номер в нём не судится.
- **Решение: функции хуков приказа и передачи названы, как их называет строка Modules плана —
  `rt_start_order_line` и `rt_handoff_instructions`.** Находка `qa-engineer` на чтении ревизии: без этих
  имён сверка кода с решением плана в конце этапов не нашла бы их мест.
- **Проверка шага 1.7 заменена:** `sed -nE 's/^- Замер без перезапуска: ([0-9]+)$/\1/p' docs/tasks/RT-3965-start-context-rules-load/progress.md` → >= 1
- **Решение: проверки шагов, гоняющие наборы, читают итог одного параллельного прогона всех наборов
  из кэша — слово владельца 06.12 в чате: «Запустить наборы разом и брать итог из кэша (рекомендую)».**
  Канонический прогон `plan-run` рвался на шаге 10.2 по пределу 150 с: проверки шагов гоняли
  `start-output` четыре раза и `dispatch` дважды. Замер 06.12 по наборам: шаги при одном прогоне на
  набор — около 113 с, наборы строки «Input» после шагов — ещё не меньше 39 с, итого около 152 с.
  Первая проверка запускает тринадцать наборов разом в `${TMPDIR}/rt3965-suites-<ключ>`; ключ —
  номер и время старта процесса прогона, которому подчинены проверки (`$PPID`): кэш живёт один прогон
  и не берётся ни из другого прогона, ни из другой сессии (находка `qa-engineer` на отпечатке c3c37271). Остальные проверки читают оттуда же код выхода набора (не ноль — пустой вывод, шаг красный) и
  число случаев с прежними порогами. Наборы гоняются целиком, пороги не снижены; шаги 8.5 и 8.6 (jest,
  около секунды) не менялись.
- **Проверка шага 3.1 заменена:** `set -o pipefail; k="$PPID-$(ps -o lstart= -p "$PPID" | shasum | cut -c1-12)"; c="${TMPDIR:-/tmp}/rt3965-suites-$k"; if [ ! -d "$c" ]; then rm -rf "$c.part"; mkdir -p "$c.part"; for s in projects/agent-kit/tests/start-output.test.sh projects/agent-kit/tests/dispatch.test.sh projects/agent-kit/tests/task-context-load.test.sh projects/agent-kit/tests/turn-entry-load.test.sh projects/agent-kit/tests/git-guard-main.test.sh projects/agent-kit/tests/owner-stop-call-guard.test.sh projects/agent-kit/tests/handoff-entry-guard.test.sh projects/agent-kit/tests/skill-gate-start.test.sh projects/agent-kit/tests/skill-gate-rearm.test.sh projects/agent-kit/tests/record-count.test.sh projects/agent-kit/tests/handoff-write.test.sh tools/tests/session-time-rules.test.sh tools/tests/start-order-line.test.sh; do ( bash "$s" > "$c.part/${s##*/}.out" 2>&1; echo $? > "$c.part/${s##*/}.code" ) & done; wait; mv "$c.part" "$c"; fi; test "$(cat "$c/session-time-rules.test.sh.code")" = 0 && sed -nE 's/^.*: ([0-9]+) ok, 0 failures$/\1/p' "$c/session-time-rules.test.sh.out"` → >= 6
- **Проверка шага 5.2 заменена:** `set -o pipefail; k="$PPID-$(ps -o lstart= -p "$PPID" | shasum | cut -c1-12)"; c="${TMPDIR:-/tmp}/rt3965-suites-$k"; if [ ! -d "$c" ]; then rm -rf "$c.part"; mkdir -p "$c.part"; for s in projects/agent-kit/tests/start-output.test.sh projects/agent-kit/tests/dispatch.test.sh projects/agent-kit/tests/task-context-load.test.sh projects/agent-kit/tests/turn-entry-load.test.sh projects/agent-kit/tests/git-guard-main.test.sh projects/agent-kit/tests/owner-stop-call-guard.test.sh projects/agent-kit/tests/handoff-entry-guard.test.sh projects/agent-kit/tests/skill-gate-start.test.sh projects/agent-kit/tests/skill-gate-rearm.test.sh projects/agent-kit/tests/record-count.test.sh projects/agent-kit/tests/handoff-write.test.sh tools/tests/session-time-rules.test.sh tools/tests/start-order-line.test.sh; do ( bash "$s" > "$c.part/${s##*/}.out" 2>&1; echo $? > "$c.part/${s##*/}.code" ) & done; wait; mv "$c.part" "$c"; fi; test "$(cat "$c/git-guard-main.test.sh.code")" = 0 && sed -nE 's/^.*: ([0-9]+) ok, 0 провалов$/\1/p' "$c/git-guard-main.test.sh.out"` → >= 5
- **Проверка шага 5.4 заменена:** `set -o pipefail; k="$PPID-$(ps -o lstart= -p "$PPID" | shasum | cut -c1-12)"; c="${TMPDIR:-/tmp}/rt3965-suites-$k"; if [ ! -d "$c" ]; then rm -rf "$c.part"; mkdir -p "$c.part"; for s in projects/agent-kit/tests/start-output.test.sh projects/agent-kit/tests/dispatch.test.sh projects/agent-kit/tests/task-context-load.test.sh projects/agent-kit/tests/turn-entry-load.test.sh projects/agent-kit/tests/git-guard-main.test.sh projects/agent-kit/tests/owner-stop-call-guard.test.sh projects/agent-kit/tests/handoff-entry-guard.test.sh projects/agent-kit/tests/skill-gate-start.test.sh projects/agent-kit/tests/skill-gate-rearm.test.sh projects/agent-kit/tests/record-count.test.sh projects/agent-kit/tests/handoff-write.test.sh tools/tests/session-time-rules.test.sh tools/tests/start-order-line.test.sh; do ( bash "$s" > "$c.part/${s##*/}.out" 2>&1; echo $? > "$c.part/${s##*/}.code" ) & done; wait; mv "$c.part" "$c"; fi; test "$(cat "$c/owner-stop-call-guard.test.sh.code")" = 0 && sed -nE 's/^.*: ([0-9]+) ok, 0 провалов$/\1/p' "$c/owner-stop-call-guard.test.sh.out"` → >= 72
- **Проверка шага 7.2 заменена:** `set -o pipefail; k="$PPID-$(ps -o lstart= -p "$PPID" | shasum | cut -c1-12)"; c="${TMPDIR:-/tmp}/rt3965-suites-$k"; if [ ! -d "$c" ]; then rm -rf "$c.part"; mkdir -p "$c.part"; for s in projects/agent-kit/tests/start-output.test.sh projects/agent-kit/tests/dispatch.test.sh projects/agent-kit/tests/task-context-load.test.sh projects/agent-kit/tests/turn-entry-load.test.sh projects/agent-kit/tests/git-guard-main.test.sh projects/agent-kit/tests/owner-stop-call-guard.test.sh projects/agent-kit/tests/handoff-entry-guard.test.sh projects/agent-kit/tests/skill-gate-start.test.sh projects/agent-kit/tests/skill-gate-rearm.test.sh projects/agent-kit/tests/record-count.test.sh projects/agent-kit/tests/handoff-write.test.sh tools/tests/session-time-rules.test.sh tools/tests/start-order-line.test.sh; do ( bash "$s" > "$c.part/${s##*/}.out" 2>&1; echo $? > "$c.part/${s##*/}.code" ) & done; wait; mv "$c.part" "$c"; fi; test "$(cat "$c/dispatch.test.sh.code")" = 0 && sed -nE 's/^.*: ([0-9]+) ok, 0 провалов$/\1/p' "$c/dispatch.test.sh.out"` → >= 69
- **Проверка шага 8.1 заменена:** `set -o pipefail; k="$PPID-$(ps -o lstart= -p "$PPID" | shasum | cut -c1-12)"; c="${TMPDIR:-/tmp}/rt3965-suites-$k"; if [ ! -d "$c" ]; then rm -rf "$c.part"; mkdir -p "$c.part"; for s in projects/agent-kit/tests/start-output.test.sh projects/agent-kit/tests/dispatch.test.sh projects/agent-kit/tests/task-context-load.test.sh projects/agent-kit/tests/turn-entry-load.test.sh projects/agent-kit/tests/git-guard-main.test.sh projects/agent-kit/tests/owner-stop-call-guard.test.sh projects/agent-kit/tests/handoff-entry-guard.test.sh projects/agent-kit/tests/skill-gate-start.test.sh projects/agent-kit/tests/skill-gate-rearm.test.sh projects/agent-kit/tests/record-count.test.sh projects/agent-kit/tests/handoff-write.test.sh tools/tests/session-time-rules.test.sh tools/tests/start-order-line.test.sh; do ( bash "$s" > "$c.part/${s##*/}.out" 2>&1; echo $? > "$c.part/${s##*/}.code" ) & done; wait; mv "$c.part" "$c"; fi; test "$(cat "$c/start-output.test.sh.code")" = 0 && sed -nE 's/^.*: ([0-9]+) ok, 0 провалов$/\1/p' "$c/start-output.test.sh.out"` → >= 5
- **Проверка шага 8.2 заменена:** `set -o pipefail; k="$PPID-$(ps -o lstart= -p "$PPID" | shasum | cut -c1-12)"; c="${TMPDIR:-/tmp}/rt3965-suites-$k"; if [ ! -d "$c" ]; then rm -rf "$c.part"; mkdir -p "$c.part"; for s in projects/agent-kit/tests/start-output.test.sh projects/agent-kit/tests/dispatch.test.sh projects/agent-kit/tests/task-context-load.test.sh projects/agent-kit/tests/turn-entry-load.test.sh projects/agent-kit/tests/git-guard-main.test.sh projects/agent-kit/tests/owner-stop-call-guard.test.sh projects/agent-kit/tests/handoff-entry-guard.test.sh projects/agent-kit/tests/skill-gate-start.test.sh projects/agent-kit/tests/skill-gate-rearm.test.sh projects/agent-kit/tests/record-count.test.sh projects/agent-kit/tests/handoff-write.test.sh tools/tests/session-time-rules.test.sh tools/tests/start-order-line.test.sh; do ( bash "$s" > "$c.part/${s##*/}.out" 2>&1; echo $? > "$c.part/${s##*/}.code" ) & done; wait; mv "$c.part" "$c"; fi; test "$(cat "$c/task-context-load.test.sh.code")" = 0 && sed -nE 's/^.*: ([0-9]+) ok, 0 провалов$/\1/p' "$c/task-context-load.test.sh.out"` → >= 16
- **Проверка шага 8.3 заменена:** `set -o pipefail; k="$PPID-$(ps -o lstart= -p "$PPID" | shasum | cut -c1-12)"; c="${TMPDIR:-/tmp}/rt3965-suites-$k"; if [ ! -d "$c" ]; then rm -rf "$c.part"; mkdir -p "$c.part"; for s in projects/agent-kit/tests/start-output.test.sh projects/agent-kit/tests/dispatch.test.sh projects/agent-kit/tests/task-context-load.test.sh projects/agent-kit/tests/turn-entry-load.test.sh projects/agent-kit/tests/git-guard-main.test.sh projects/agent-kit/tests/owner-stop-call-guard.test.sh projects/agent-kit/tests/handoff-entry-guard.test.sh projects/agent-kit/tests/skill-gate-start.test.sh projects/agent-kit/tests/skill-gate-rearm.test.sh projects/agent-kit/tests/record-count.test.sh projects/agent-kit/tests/handoff-write.test.sh tools/tests/session-time-rules.test.sh tools/tests/start-order-line.test.sh; do ( bash "$s" > "$c.part/${s##*/}.out" 2>&1; echo $? > "$c.part/${s##*/}.code" ) & done; wait; mv "$c.part" "$c"; fi; test "$(cat "$c/turn-entry-load.test.sh.code")" = 0 && sed -nE 's/^.*: ([0-9]+) ok, 0 провалов$/\1/p' "$c/turn-entry-load.test.sh.out"` → >= 33
- **Проверка шага 8.4 заменена:** `set -o pipefail; k="$PPID-$(ps -o lstart= -p "$PPID" | shasum | cut -c1-12)"; c="${TMPDIR:-/tmp}/rt3965-suites-$k"; if [ ! -d "$c" ]; then rm -rf "$c.part"; mkdir -p "$c.part"; for s in projects/agent-kit/tests/start-output.test.sh projects/agent-kit/tests/dispatch.test.sh projects/agent-kit/tests/task-context-load.test.sh projects/agent-kit/tests/turn-entry-load.test.sh projects/agent-kit/tests/git-guard-main.test.sh projects/agent-kit/tests/owner-stop-call-guard.test.sh projects/agent-kit/tests/handoff-entry-guard.test.sh projects/agent-kit/tests/skill-gate-start.test.sh projects/agent-kit/tests/skill-gate-rearm.test.sh projects/agent-kit/tests/record-count.test.sh projects/agent-kit/tests/handoff-write.test.sh tools/tests/session-time-rules.test.sh tools/tests/start-order-line.test.sh; do ( bash "$s" > "$c.part/${s##*/}.out" 2>&1; echo $? > "$c.part/${s##*/}.code" ) & done; wait; mv "$c.part" "$c"; fi; test "$(cat "$c/start-output.test.sh.code")" = 0 && sed -nE 's/^.*: ([0-9]+) ok, 0 провалов$/\1/p' "$c/start-output.test.sh.out"` → >= 9
- **Проверка шага 8.7 заменена:** `set -o pipefail; k="$PPID-$(ps -o lstart= -p "$PPID" | shasum | cut -c1-12)"; c="${TMPDIR:-/tmp}/rt3965-suites-$k"; if [ ! -d "$c" ]; then rm -rf "$c.part"; mkdir -p "$c.part"; for s in projects/agent-kit/tests/start-output.test.sh projects/agent-kit/tests/dispatch.test.sh projects/agent-kit/tests/task-context-load.test.sh projects/agent-kit/tests/turn-entry-load.test.sh projects/agent-kit/tests/git-guard-main.test.sh projects/agent-kit/tests/owner-stop-call-guard.test.sh projects/agent-kit/tests/handoff-entry-guard.test.sh projects/agent-kit/tests/skill-gate-start.test.sh projects/agent-kit/tests/skill-gate-rearm.test.sh projects/agent-kit/tests/record-count.test.sh projects/agent-kit/tests/handoff-write.test.sh tools/tests/session-time-rules.test.sh tools/tests/start-order-line.test.sh; do ( bash "$s" > "$c.part/${s##*/}.out" 2>&1; echo $? > "$c.part/${s##*/}.code" ) & done; wait; mv "$c.part" "$c"; fi; test "$(cat "$c/start-output.test.sh.code")" = 0 && sed -nE 's/^.*: ([0-9]+) ok, 0 провалов$/\1/p' "$c/start-output.test.sh.out"` → >= 13
- **Проверка шага 9.2 заменена:** `set -o pipefail; k="$PPID-$(ps -o lstart= -p "$PPID" | shasum | cut -c1-12)"; c="${TMPDIR:-/tmp}/rt3965-suites-$k"; if [ ! -d "$c" ]; then rm -rf "$c.part"; mkdir -p "$c.part"; for s in projects/agent-kit/tests/start-output.test.sh projects/agent-kit/tests/dispatch.test.sh projects/agent-kit/tests/task-context-load.test.sh projects/agent-kit/tests/turn-entry-load.test.sh projects/agent-kit/tests/git-guard-main.test.sh projects/agent-kit/tests/owner-stop-call-guard.test.sh projects/agent-kit/tests/handoff-entry-guard.test.sh projects/agent-kit/tests/skill-gate-start.test.sh projects/agent-kit/tests/skill-gate-rearm.test.sh projects/agent-kit/tests/record-count.test.sh projects/agent-kit/tests/handoff-write.test.sh tools/tests/session-time-rules.test.sh tools/tests/start-order-line.test.sh; do ( bash "$s" > "$c.part/${s##*/}.out" 2>&1; echo $? > "$c.part/${s##*/}.code" ) & done; wait; mv "$c.part" "$c"; fi; test "$(cat "$c/handoff-entry-guard.test.sh.code")" = 0 && sed -nE 's/^.*: ([0-9]+) ok, 0 провалов$/\1/p' "$c/handoff-entry-guard.test.sh.out"` → >= 12
- **Проверка шага 9.3 заменена:** `set -o pipefail; k="$PPID-$(ps -o lstart= -p "$PPID" | shasum | cut -c1-12)"; c="${TMPDIR:-/tmp}/rt3965-suites-$k"; if [ ! -d "$c" ]; then rm -rf "$c.part"; mkdir -p "$c.part"; for s in projects/agent-kit/tests/start-output.test.sh projects/agent-kit/tests/dispatch.test.sh projects/agent-kit/tests/task-context-load.test.sh projects/agent-kit/tests/turn-entry-load.test.sh projects/agent-kit/tests/git-guard-main.test.sh projects/agent-kit/tests/owner-stop-call-guard.test.sh projects/agent-kit/tests/handoff-entry-guard.test.sh projects/agent-kit/tests/skill-gate-start.test.sh projects/agent-kit/tests/skill-gate-rearm.test.sh projects/agent-kit/tests/record-count.test.sh projects/agent-kit/tests/handoff-write.test.sh tools/tests/session-time-rules.test.sh tools/tests/start-order-line.test.sh; do ( bash "$s" > "$c.part/${s##*/}.out" 2>&1; echo $? > "$c.part/${s##*/}.code" ) & done; wait; mv "$c.part" "$c"; fi; test "$(cat "$c/skill-gate-start.test.sh.code")" = 0 && sed -nE 's/^.*: ([0-9]+) ok, 0 провалов$/\1/p' "$c/skill-gate-start.test.sh.out"` → >= 22
- **Проверка шага 9.4 заменена:** `set -o pipefail; k="$PPID-$(ps -o lstart= -p "$PPID" | shasum | cut -c1-12)"; c="${TMPDIR:-/tmp}/rt3965-suites-$k"; if [ ! -d "$c" ]; then rm -rf "$c.part"; mkdir -p "$c.part"; for s in projects/agent-kit/tests/start-output.test.sh projects/agent-kit/tests/dispatch.test.sh projects/agent-kit/tests/task-context-load.test.sh projects/agent-kit/tests/turn-entry-load.test.sh projects/agent-kit/tests/git-guard-main.test.sh projects/agent-kit/tests/owner-stop-call-guard.test.sh projects/agent-kit/tests/handoff-entry-guard.test.sh projects/agent-kit/tests/skill-gate-start.test.sh projects/agent-kit/tests/skill-gate-rearm.test.sh projects/agent-kit/tests/record-count.test.sh projects/agent-kit/tests/handoff-write.test.sh tools/tests/session-time-rules.test.sh tools/tests/start-order-line.test.sh; do ( bash "$s" > "$c.part/${s##*/}.out" 2>&1; echo $? > "$c.part/${s##*/}.code" ) & done; wait; mv "$c.part" "$c"; fi; test "$(cat "$c/start-output.test.sh.code")" = 0 && sed -nE 's/^.*: ([0-9]+) ok, 0 провалов$/\1/p' "$c/start-output.test.sh.out"` → >= 14
- **Проверка шага 9.5 заменена:** `set -o pipefail; k="$PPID-$(ps -o lstart= -p "$PPID" | shasum | cut -c1-12)"; c="${TMPDIR:-/tmp}/rt3965-suites-$k"; if [ ! -d "$c" ]; then rm -rf "$c.part"; mkdir -p "$c.part"; for s in projects/agent-kit/tests/start-output.test.sh projects/agent-kit/tests/dispatch.test.sh projects/agent-kit/tests/task-context-load.test.sh projects/agent-kit/tests/turn-entry-load.test.sh projects/agent-kit/tests/git-guard-main.test.sh projects/agent-kit/tests/owner-stop-call-guard.test.sh projects/agent-kit/tests/handoff-entry-guard.test.sh projects/agent-kit/tests/skill-gate-start.test.sh projects/agent-kit/tests/skill-gate-rearm.test.sh projects/agent-kit/tests/record-count.test.sh projects/agent-kit/tests/handoff-write.test.sh tools/tests/session-time-rules.test.sh tools/tests/start-order-line.test.sh; do ( bash "$s" > "$c.part/${s##*/}.out" 2>&1; echo $? > "$c.part/${s##*/}.code" ) & done; wait; mv "$c.part" "$c"; fi; test "$(cat "$c/skill-gate-rearm.test.sh.code")" = 0 && sed -nE 's/^.*: ([0-9]+) ok, 0 провалов$/\1/p' "$c/skill-gate-rearm.test.sh.out"` → >= 20
- **Проверка шага 9.6 заменена:** `set -o pipefail; k="$PPID-$(ps -o lstart= -p "$PPID" | shasum | cut -c1-12)"; c="${TMPDIR:-/tmp}/rt3965-suites-$k"; if [ ! -d "$c" ]; then rm -rf "$c.part"; mkdir -p "$c.part"; for s in projects/agent-kit/tests/start-output.test.sh projects/agent-kit/tests/dispatch.test.sh projects/agent-kit/tests/task-context-load.test.sh projects/agent-kit/tests/turn-entry-load.test.sh projects/agent-kit/tests/git-guard-main.test.sh projects/agent-kit/tests/owner-stop-call-guard.test.sh projects/agent-kit/tests/handoff-entry-guard.test.sh projects/agent-kit/tests/skill-gate-start.test.sh projects/agent-kit/tests/skill-gate-rearm.test.sh projects/agent-kit/tests/record-count.test.sh projects/agent-kit/tests/handoff-write.test.sh tools/tests/session-time-rules.test.sh tools/tests/start-order-line.test.sh; do ( bash "$s" > "$c.part/${s##*/}.out" 2>&1; echo $? > "$c.part/${s##*/}.code" ) & done; wait; mv "$c.part" "$c"; fi; test "$(cat "$c/record-count.test.sh.code")" = 0 && sed -nE 's/^.*: ([0-9]+) ok, 0 провалов$/\1/p' "$c/record-count.test.sh.out"` → >= 38
- **Проверка шага 10.1 заменена:** `set -o pipefail; k="$PPID-$(ps -o lstart= -p "$PPID" | shasum | cut -c1-12)"; c="${TMPDIR:-/tmp}/rt3965-suites-$k"; if [ ! -d "$c" ]; then rm -rf "$c.part"; mkdir -p "$c.part"; for s in projects/agent-kit/tests/start-output.test.sh projects/agent-kit/tests/dispatch.test.sh projects/agent-kit/tests/task-context-load.test.sh projects/agent-kit/tests/turn-entry-load.test.sh projects/agent-kit/tests/git-guard-main.test.sh projects/agent-kit/tests/owner-stop-call-guard.test.sh projects/agent-kit/tests/handoff-entry-guard.test.sh projects/agent-kit/tests/skill-gate-start.test.sh projects/agent-kit/tests/skill-gate-rearm.test.sh projects/agent-kit/tests/record-count.test.sh projects/agent-kit/tests/handoff-write.test.sh tools/tests/session-time-rules.test.sh tools/tests/start-order-line.test.sh; do ( bash "$s" > "$c.part/${s##*/}.out" 2>&1; echo $? > "$c.part/${s##*/}.code" ) & done; wait; mv "$c.part" "$c"; fi; test "$(cat "$c/handoff-write.test.sh.code")" = 0 && sed -nE 's/^.*: ([0-9]+) ok, 0 провалов$/\1/p' "$c/handoff-write.test.sh.out"` → >= 35
- **Проверка шага 10.2 заменена:** `set -o pipefail; k="$PPID-$(ps -o lstart= -p "$PPID" | shasum | cut -c1-12)"; c="${TMPDIR:-/tmp}/rt3965-suites-$k"; if [ ! -d "$c" ]; then rm -rf "$c.part"; mkdir -p "$c.part"; for s in projects/agent-kit/tests/start-output.test.sh projects/agent-kit/tests/dispatch.test.sh projects/agent-kit/tests/task-context-load.test.sh projects/agent-kit/tests/turn-entry-load.test.sh projects/agent-kit/tests/git-guard-main.test.sh projects/agent-kit/tests/owner-stop-call-guard.test.sh projects/agent-kit/tests/handoff-entry-guard.test.sh projects/agent-kit/tests/skill-gate-start.test.sh projects/agent-kit/tests/skill-gate-rearm.test.sh projects/agent-kit/tests/record-count.test.sh projects/agent-kit/tests/handoff-write.test.sh tools/tests/session-time-rules.test.sh tools/tests/start-order-line.test.sh; do ( bash "$s" > "$c.part/${s##*/}.out" 2>&1; echo $? > "$c.part/${s##*/}.code" ) & done; wait; mv "$c.part" "$c"; fi; test "$(cat "$c/dispatch.test.sh.code")" = 0 && sed -nE 's/^.*: ([0-9]+) ok, 0 провалов$/\1/p' "$c/dispatch.test.sh.out"` → >= 70
- **Проверка шага 11.5 заменена:** `set -o pipefail; k="$PPID-$(ps -o lstart= -p "$PPID" | shasum | cut -c1-12)"; c="${TMPDIR:-/tmp}/rt3965-suites-$k"; if [ ! -d "$c" ]; then rm -rf "$c.part"; mkdir -p "$c.part"; for s in projects/agent-kit/tests/start-output.test.sh projects/agent-kit/tests/dispatch.test.sh projects/agent-kit/tests/task-context-load.test.sh projects/agent-kit/tests/turn-entry-load.test.sh projects/agent-kit/tests/git-guard-main.test.sh projects/agent-kit/tests/owner-stop-call-guard.test.sh projects/agent-kit/tests/handoff-entry-guard.test.sh projects/agent-kit/tests/skill-gate-start.test.sh projects/agent-kit/tests/skill-gate-rearm.test.sh projects/agent-kit/tests/record-count.test.sh projects/agent-kit/tests/handoff-write.test.sh tools/tests/session-time-rules.test.sh tools/tests/start-order-line.test.sh; do ( bash "$s" > "$c.part/${s##*/}.out" 2>&1; echo $? > "$c.part/${s##*/}.code" ) & done; wait; mv "$c.part" "$c"; fi; test "$(cat "$c/start-order-line.test.sh.code")" = 0 && sed -nE 's/^.*: ([0-9]+) ok, 0 failures$/\1/p' "$c/start-order-line.test.sh.out"` → >= 2
- **Решение: порог остановки окна дерева поднимается до 60 % при автосжатии на 50 %, страж не
  правится — допущение, владелец увидит в окне одобрения.** При равных порогах страж с 40 % велит
  сворачиваться руками, а с 50 % отказывает каждому вызову раньше сжатия. Affected stage of the plan: 4.
- **Решение: передача идёт сразу после «Где стоим» с потолком не меньше 4 500 символов; карта хода
  уступает путём раньше передачи, законы и словарь — первыми — допущение, владелец увидит в окне
  одобрения.** Части этой ветки: карта 4 334, законы 1 764, раздел словаря 1 929, строка главной ветки
  463, перезарядка 657, «Где стоим» 594; разделы передач в истории — 1 411…4 484. Договорённость
  (`SC-AK-2352`, `SC-AK-2353`) правится этапом 13. Affected stage of the plan: 2, 8, 13.
- **Решение: живая проверка считает успехи по журналу, а не число прогонов — допущение, владелец увидит
  в окне одобрения.** Успех: первый вызов отказан, оба правила загружены, после автосжатия то же и
  прочитана передача. Affected stage of the plan: 12.
- **Решение: предел старта — «предел хоста − запас» в единице, которую записал замер, а не число 9 500 —
  допущение, владелец увидит в окне одобрения.** Предел мерится парой «целиком при N, в файл при
  N + δ» и пробой, где символы влезают, а байты нет. Affected stage of the plan: 1, 2, 11.
- **Решение: метрика — доля стартов на ветке задачи (запуск и каждое сжатие), где оба правила загружены
  до первого неотказанного вызова — допущение, владелец увидит в окне одобрения.** Главная ветка
  считается отдельно. Affected stage of the plan: 3.
- **Решение: цель сужена до этого дерева; выпуск пакета и подъём версии в других деревьях — отдельная
  задача после влития — допущение, владелец увидит в окне одобрения.** Affected stage of the plan: нет.
- **Решение: метрику считает флаг `--rules` команды `tools/session-time.mjs` с набором; база снимается
  до первой правки пакета — допущение, владелец увидит в окне одобрения.** Affected stage of the plan: 3.
- **Решение: пробы сжатия и локальных настроек стоят в этапе 1; указания итогу сжатия строятся, только
  если проба показала, что итог им следует — допущение, владелец увидит в окне одобрения.** Иначе этап
  10 снимается отдельной строкой решений с причиной. Affected stage of the plan: 1, 10.
- **Решение: цена входа (`ENTRY_HOOKS`) не правится — допущение, владелец увидит в окне одобрения.**
  Сценария договорённости на неё нет. Affected stage of the plan: нет.
- **Решение: гард входа из передачи читает только запись гейта, одной функцией `gate-record.sh` —
  допущение, владелец увидит в окне одобрения.** Этого требует `SC-AK-2378`, а общая функция не даёт
  седьмой копии пути записи. Affected stage of the plan: 9.
- **Решение: профиль дерева остаётся источником главной ветки: окружение, затем строка профиля копии
  `cwd` текстом, затем удалённая ветка — допущение, владелец увидит в окне одобрения.** Только окружение
  ломает `SC-AK-1252`: в его наборе три случая из четырёх краснеют. Договорённость (`SC-AK-2389`) и
  `delivery-tree` правятся этапом 13. Affected stage of the plan: 5, 13.
- **Решение: наборы получают `cwd` копии набора на её главной ветке через `RT_TEST_CWD` в `lib.sh` —
  допущение, владелец увидит в окне одобрения.** Сейчас `input_cmd` даёт `cwd` рабочей копии, и на
  ветке задачи требование начала откажет `skill-gate.test.sh` (17 вызовов), `skill-gate-design.test.sh`
  (9) и `skill-gate-refusal.test.sh` (3). Affected stage of the plan: 6, 9.
- **Решение: факты начала и подгонка части под потолок — два файла, `facts-start.sh` и `start-fit.sh`;
  гард остановки не грузит `facts.sh` и выходит на снятии фона по `command -v` — допущение, владелец
  увидит в окне одобрения.** Affected stage of the plan: 5, 8.
- **Решение: пробы правят `.claude/settings.local.json` владельца только с копией вне дерева и
  возвратом побайтно — допущение, владелец увидит в окне одобрения.** Хэш до проб:
  `9e08370d27c5093f9d4e01fb40a2baa90864b3de4dc84f7bbb6427acc92c173c`. Affected stage of the plan: 1.
- **Решение: шаг цены входа «не больше 42 000» снят — допущение, владелец увидит в окне одобрения.**
  У него не было ни запаса, ни сценария. Affected stage of the plan: нет.
- **Решение: `SC-AK-2357` держит набор дерева `tools/tests/start-order-line.test.sh`, `SC-AK-2384` —
  спеки `sync.spec.ts` и `config.spec.ts`, вторую половину `SC-AK-2366` — строка о сбое в
  `start-order.sh` — допущение, владелец увидит в окне одобрения.** Без набора `check-specs.mjs`
  отказывает сценарию. Affected stage of the plan: 8, 9, 11.
- **Решение: пробы предела ставятся флагом `--settings` безоконного запуска, а не в
  `.claude/settings.local.json`.** Флаг добавляет пробный хук только к пробной сессии, локальные
  настройки владельца для шагов 1.1–1.4 не трогаются. Хуки старта пишут журнал до обращения к
  модели, поэтому пробы идут и при исчерпанном недельном лимите учётной записи. Affected stage of
  the plan: 1.
- Замер предела хоста: 10000
- Замер предела хоста сверх: 10001
- Версия хоста замера: 2.1.325 (Claude Code); сессии `ae87f16c` — 10 000 символов целиком,
  `26a74bc1` — 10 001 символ в файл с отметкой «Output too large (9.8KB)».
- Единица предела: символ
- Запас предела: 500
- Основание единицы: 10 000 кириллических символов — 19 980 байт — пришли целиком (сессия
  `ae87f16c`), то есть байты сверх предела в файл не уводят. Запас 500 символов покрывает
  разделители склейки и строку о сбое записи.
- Предел на: ответ
- Основание: два пробных хука по 6000 символов, 12 000 в сумме, пришли целиком оба рядом с
  тремя командами старта локальных настроек и ответом диспетчера в файле (сессия `f20a8b95`,
  журнал записи `hook_additional_context` — массив, по элементу на ответ).
- Замер настроек: 1
- Основание: `RT_PROBE_START_RULES` — `task-flow-plan` в `.claude/settings.json` и
  `task-delivery-loop` в `.claude/settings.local.json`; новая сессия `611ff03a` увидела в хуке старта
  `task-delivery-loop`. Локальное значение перекрывает общее, SC-AK-2390 подтверждён пробой.
- Замер без перезапуска: 3
- Основание: смена локального значения посреди этой сессии подействовала сразу. Три вызова `Bash`
  после смены из трёх увидели новое значение; `RT_WINDOW_STOP_PCT` = 1 в локальных настройках
  отказал уже первому следующему вызову хуком окна. Хост перечитывает `env` настроек без
  перезапуска, а проверка шага 1.7 ждала `= 0`: шаг не отмечен, ожидание шага расходится с хостом.
- Локальные настройки после проб: `shasum -a 256` — `9e08370d27c5093f9d4e01fb40a2baa90864b3de4dc84f7bbb6427acc92c173c`, как до проб;
  пробная строка общих настроек снята возвратом файла к истории.
- Замер сжатия: 3
- Итог несёт указания: да
- Основание: в журнале сессии `9fda96aa` три сжатия; итог каждого несёт путь к `progress.md` и имя
  `task-flow`. Третье прошло с пробным хуком перед сжатием, и его итог первой строкой несёт метку
  хука `RT-PROBE-COMPACT-7731` и приказ загрузить `task-flow` и `task-delivery-loop`. Пробный хук
  снят, локальные настройки возвращены к хешу до проб.
- **Решение: на этапе 13 статья «The start requirement» и сценарий SC-AK-2390 переписываются по
  пробе 1.7: значение `env` настроек действует с ближайшего вызова, без перезапуска сессии.** Текст
  договорённости `spec.md:267-268` говорит «from the next session», проба его опровергла; нашли
  `goal-critic` и `product-strategist` на чтении ревизии bafd9b3a. Affected stage of the plan: 13.
- **Решение: шаг 1.5 делается в живой сессии исполнителя, без ожидания сброса недельного лимита.**
  Безоконный запуск по-прежнему отвечает «You've hit your weekly limit» до 09.12.2026, но лимит
  закрывает только этот путь, не задачу. Пробный хук перед сжатием
  `/private/tmp/claude-501/s/811751567204/scratchpad/probe/compact-probe.sh` поставлен в
  `.claude/settings.local.json` (действует без перезапуска, замер 1.7); сжатие командой `/compact`
  делает владелец, автоматическое — этой же сессией. После замера хук убирается, файл сверяется с
  хешем `9e08370d…`. Affected stage of the plan: 1, 10.
- Потолок передачи: 4500
- **Замер шага 2.1:** раздел «Handover of the session» в 165 версиях `docs/tasks/*/progress.md` из
  истории (последние 400 коммитов, `wc -m` в UTF-8): минимум 1010, медиана 2640, 90-й процентиль
  3296, 95-й 3460, максимум 3866 символов. Потолок 4500 — максимум с запасом 16 %. Отметка шага ждёт
  шаг 1.5 по порядку.
- Сумма потолков: 9400
- **Замер шага 2.2:** потолки в символах, по месту в выводе старта: строка приказа
  (`start-order.sh`) 500 — с строкой о незаписанной записи она длиннее 300; «Где стоим» с путями
  плана, progress и списком папок (`task-context-load.sh`) 1000 — сейчас наибольший раздел 623; передача 4500; карта хода 900;
  перезарядка гейта (`skill-gate-rearm.sh`) 600 — сейчас 556; главная ветка
  (`main-run-context.sh`) 400 — сейчас 350; словарь (`glossary-load.sh`) 1000 — раздел «Not written
  here» 1502 сверх потолка уходит путём; индекс законов (`constitution-index.sh`) 200 — путь папки
  вместо 1606; метрика старта 0; разделители и резерв диспетчера 300. Сумма 9400 против
  «предел 10000 − запас 500» = 9500, остаток 100. Нынешний вывод частей: словарь 23685, контекст
  задачи 17842, вход хода 5936. Отметка шага ждёт шаг 1.5 по порядку.
- База метрики: 0 из 42
- **Замер шага 3.2:** `node tools/session-time.mjs --rules` по 21 журналу всех копий дерева,
  изменённым с 2026-11-28 (`find ~/.claude/projects -maxdepth 2 -path '*rt-tools*' -name '*.jsonl'
  -newermt 2026-11-28`), до первой правки пакета: ветка задачи — запуск 0 из 3, сжатие 0 из 26;
  главная — запуск 0 из 8, сжатие 0 из 2; другая — запуск 0 из 1, сжатие 0 из 2. Ни один старт не
  загрузил оба правила до первого прошедшего вызова. Набор `tools/tests/session-time-rules.test.sh`
  — 9 ok, прежний `session-time.test.sh` — 100 ok. Отметки шагов 3.1 и 3.2 ждут шаг 1.5 по порядку.
- **Решение: отказ раскладки по сумме потолков печатает `projects/agent-kit/src/lib/commands.ts` —
  превышение следа плана на один файл без нового модуля.** `planSync` считает `start`, а команду
  `sync` печатает `commands.ts`: без строки отказа раскладка молча не писала бы ничего. Отказы
  раскладки целиком собраны там в одну функцию `layoutRefusal`, иначе сложность `sync` выше 10.
  Affected stage of the plan: 8.
- **Решение: ревизия плана bafd9b3a одобрена владельцем в окне 06.12.2026, `plan-red` записал
  отметку.** Строка приказа в `CLAUDE.md` (шаг 11.4) записана раньше этапа по слову владельца,
  коммит `4eaf96627`. Affected stage of the plan: 11.
- **Решение: две находки живой проверки исправлены в ветке.** Отказ требования начала печатал ««�»
  вместо имени ветки: bash 3.2 читает первый байт «»» как часть имени `$branch`; в
  `projects/agent-kit/assets/hooks/skill-gate-start.sh` имя взято в фигурные скобки, случай SC-AK-2358
  «отказ называет ветку целиком» добавлен в набор. Счётчик `tools/session-time-rules.mjs` принимал
  копии запроса `api-request-blob` за первый вызов после сжатия и давал «сжатие 0 из 4»; теперь
  читает только записи `assistant` и `user`, случай добавлен в `tools/tests/session-time-rules.test.sh`.
  Affected stage of the plan: 12.
- **Решение: связи и номера наборов против строк «Связность» и «Ввод» плана.** Связи на деле выше
  названных, каждая нужна; номера стоят в наборах из диапазона SC-AK-2331…SC-AK-2390, а проверка
  читает только номера, названные поимённо.
  - превышение: `projects/agent-kit/assets/hooks/skill-gate-start.sh` исходящие 0 → 3 при названных 2 — третья связь `decide.sh`: отказ печатается тем же `rt_decide`, что у гейта, иначе таблица решений и счёт причины `start` его не видят.
  - превышение: `projects/agent-kit/assets/hooks/handoff-entry-guard.sh` исходящие 5 → 7 при названных 6 — седьмая связь `facts-start.sh`: гард берёт список правил начала из `rt_start_rules`, а не держит свой.
  - превышение: `projects/agent-kit/tests/start-output.test.sh` исходящие 0 → 2 при названной 1 — набор зовёт `rt_start_order_line` из `start-order.sh` прямо, чтобы проверить строку приказа без диспетчера.
  - отказ от поимённого номера: `projects/agent-kit/tests/task-context-load.test.sh` несёт SC-AK-2399, SC-AK-2346, SC-AK-2347, SC-AK-2349, SC-AK-2350, SC-AK-2351 из диапазона строки «Ввод».
  - отказ от поимённого номера: `projects/agent-kit/tests/turn-entry-load.test.sh` несёт SC-AK-2399, SC-AK-2343, SC-AK-2344, SC-AK-2345, SC-AK-2352 из диапазона.
  - отказ от поимённого номера: `projects/agent-kit/tests/skill-gate-rearm.test.sh` несёт SC-AK-2367 и SC-AK-2370 из диапазона.
  - отказ от поимённого номера: `projects/agent-kit/tests/handoff-entry-guard.test.sh` несёт SC-AK-2378 из диапазона.
  - отказ от поимённого номера: `projects/agent-kit/tests/record-count.test.sh` несёт SC-AK-2377 из диапазона.
  - отказ от поимённого номера: `tools/tests/start-order-line.test.sh` несёт SC-AK-2357 из диапазона.
  - отказ от номера сценария: `tools/tests/session-time-rules.test.sh` — счётчик `--rules` принадлежит инструменту дерева `tools/session-time.mjs`, у которого нет спека; его прежний набор `tools/tests/session-time.test.sh` тоже без номеров. Счётчик — мера метрики задачи, а не поведение пакета.
  Affected stage of the plan: 13.
- **Решение: первый круг ревью (qa-engineer, product-strategist, goal-critic), путь полный.**
  Исправлено:
  - метка незаписанной записи своя у каждой копии: `gate-record.sh:rt_gate_unwritten_file` с ключом
    каталога проекта, `start-order.sh` берёт путь оттуда; случай «отметка другой копии не названа»;
    статья `rule-gate-start` больше не обещает записи в наблюдения — её не было в коде;
  - `facts-start.sh:rt_start_rules` сам оставляет только разложенные правила; пять повторов фильтра
    убраны, гард входа и указания сжатию больше не требуют неразложенного `task-flow`;
  - `start-fit.sh` берёт UTF-8 локаль машины (`C.UTF-8` первой), а не `en_US.UTF-8`;
  - список инструментов с областью и ветви гейта держит равными случай SC-AK-2372 набора;
  - передача держит незакоммиченное и коммиты в десяти строках с остатком; случай SC-AK-2343;
  - `RT_COMPACT_LINE` убран, отрезок 300 — константа `rt_handoff_instructions`;
  - лишние экспорты `tools/session-time-rules.mjs` сняты, шапка `branchKind` называет, как гейт и
    счётчик расходятся в понятии ветки задачи;
  - тексты: отказ начала — «каждый вызов отказан до загрузки», строка перезарядки — «на ветке задачи»;
  - строка `CLAUDE.md` по выбору владельца «Как в хуке»: на ветке задачи и после сжатия — первым
    делом, на главной — до первой правки, роль правил не грузит.
  Списано с причиной:
  - qa 5, текст приказа в трёх модулях: `answers.sh` по плану не подключает ничего (исходящие 0 → 0),
    перестановку по началу строки держат SC-AK-2385 диспетчера и SC-AK-2392 передачи — переформулировка
    краснеет в них;
  - qa 6, запасной выход снятия фона: проверка шага 5.3 запрещает встроенный список, а раскладка кладёт
    хуки вместе — неполной раскладки `facts-start.sh` не бывает;
  - qa 7, потолки перезарядки и главной ветки: строка перезарядки 583 символа из 600; правило сверх
    предела хоста добавляет около 170, их покрывают резерв 300 и запас 500 предела старта;
  - qa 8, `facts.sh:rt_fact_default_branch`: общая функция библиотеки фактов, деревья-потребители могут
    её звать — снимает её выпуск пакета, не эта задача;
  - qa 9, проба таблицы решений с главной веткой: без неё каждая строка гейта читалась бы как отказ
    начала; отказ начала держит свой набор, 33 случая;
  - qa 12, строка «Зависимости» плана: план после коммита не правится, три связи записаны с причинами
    в ревизии;
  - стратег 3, задача выпуска: по плану её заводит главный агент после влития, номер будет в PR;
  - стратег 4 и goal-critic 3, отказ после сжатия вживую: в тело PR одной строкой, что SC-AK-2367
    держит набор.
- **Решение: второй круг ревью (qa-engineer).** `review-path --round-two --serious 6` — нужен.
  Исправлено:
  - живой отказ этой сессии 06.12 13:03: роль qa сжалась под признаком сессии, и перезарядка сняла
    запись правил главной сессии — следующий вызов отказан. `skill-gate-rearm.sh` теперь снимает
    запись роли: по `agent_id`, иначе по журналу `subagents/agent-<id>.jsonl`; роли не велит грузить
    правила начала. Случаи SC-AK-1049 по `agent_id`, по журналу роли и по сохранённому журналу сессии;
  - qa, высокая: гард входа из передачи судил роль по записи сессии — роль теперь пропускается, как в
    требовании начала; случаи SC-AK-2364 с отказом сессии и проходом роли;
  - qa 7 первого круга, пересчёт: строка перезарядки в этом дереве была 765 символов при потолке 600;
    текст сжат, с правилом сверх предела хоста — 580;
  - SC-AK-2372 проверяет, что ветви гейта прочитаны (имён не меньше четырёх), а не проходит пустым.
  Списано с причиной:
  - qa 3, `start-fit.sh` повторяет выбор локали `utf8.sh`: по плану `start-fit.sh` не подключает
    ничего; под диспетчером локаль уже выставлена, свой выбор нужен вызову без диспетчера;
  - строка приказа старта у роли: хост даёт роли событие старта с признаком сессии; чтобы хук её
    узнавал, ему нужно общее чтение ввода — новая связь сверх плана. Гарды роль не отказывают, строка
    `CLAUDE.md` говорит, что роль правил не грузит; хук — в «не сделано здесь».

- **Цена:** сверх плана — три ревизии плана (bafd9b3a, 5f165fb4, fd909d97), второе живое сжатие в
  отдельной пробной сессии с порогом 15 %, перенос девяти сценариев на свободные номера после
  вливания главной, возврат уточнения к коммиту плана, правка хука записи правил и её откат.
- **Отменено:** строка «Живое сжатие: успех» по журналу `9fda96aa` — отказа там не было; строка
  «Причина» в уточнении задачи — уточнение после коммита плана не правится; предел `plan-run` 170 с из
  ревизии fd909d97 — владелец поднял его сам настройкой главной ветки, без задачи.

## Цитаты из разбора и хода работы

- **Ревизия 06.12 по слову владельца:** проверки семнадцати шагов читают итог одного параллельного
  прогона наборов из кэша (решение в «Decisions along the way»); строка успеха 12.2 снята. По слову
  владельца в ревизию вошёл предел `plan-run` 170 с — строки «Файл добавлен» на `plan-run.mjs` и текст
  `task-flow-plan`; страж движка пускает правку только после одобрения ревизии.

- **Предел 170 с — отдельной задачей, слово владельца 06.12 в окне.** Страж движка читает только
  строку «Code (правится)» самого `plan.md`, строки «Файл добавлен» он не видит; одобренный план не
  правится. `plan-run.mjs` и текст `task-flow-plan` в этой ветке остаются со 150 с: прогон с кэшем
  занимает 90–100 с.

- **Next step:** сверка `qa-engineer` с планом, набор перед отправкой, разбор папки, PR черновиком.
  Предел `plan-run` 170 с владелец поднимает сам, задачи на него нет — слово владельца 06.12: «не
  заводи задачу», «удали её».

- [x] 1.5 Сжать сессию с пробным хуком перед сжатием, печатающим метку, автоматически и командой /compact с текстом владельца и записать строки «Замер сжатия: N» и «Итог несёт указания: да» или «нет»

## Одобрение плана

«Одобряю план RT-3965»

## Чем подтверждено

- Набор перед отправкой (`git-guard-push-ahead.sh`): зелёный, 33 шага, «the set is green, the push passes from the marks»; наборы хуков (`test-hooks`) — 605 с, сценарии дерева (`tools/tests/run.sh`) — 139 с.
- Сверка итога с планом (`plan-diff-read`, `qa-engineer`): `PLAN-DIFF 58d955fc… 1c353805… match`, после последнего вливания главной ветки.
- Ревью: полный путь. Первый и второй круги закрыты коммитами 448105bec, 03e28135a, e538d175b. Круг результата 06.12: `goal-critic` нашёл обход — чтение одной строки `SKILL.md` засчитывалось загрузкой, исправлено в гейте начала и счётчике; `product-strategist` — потолок передачи выше потолка хука, исправлено; `qa-engineer` — передача у потолка выводила хук за 5 400 символов, исправлено. После вливания главной: номера сценариев перенесены, таблица решений в пределе 500 строк, пять новых хуков исполняемые, набор гарда входа со своим деревом.
- Живые проверки: старт — сессия «Живой отказ», журнал `a42e277b`; сжатие — пробная сессия с порогом 15 %, журнал `b7788b80`, автосжатие 06.12 12:05Z, первый `Read` после него отказан требованием начала, после загрузки обоих правил прошёл. Журналы с тех пор удалены хостом; `pnpm run session:time -- --rules --since 2026-12-06` по оставшимся: ветка задачи, запуск 3 из 3, сжатие 4 из 6.
- Наборы: start-output 15, skill-gate-start 36, turn-entry-load 36, skill-gate 106, skill-gate-rearm 24, handoff-entry-guard 16, handoff-write 38, task-context-load 19, dispatch 73, session-time-rules 11 — везде 0 провалов.

## Оставшийся шаг

Слияние в главную ветку — кнопкой владельца.

Не сделано здесь:
- Выпуск пакета: другие деревья получат требование начала и вывод старта только новой версией пакета.
- Вердикт метрики: `pnpm run session:time -- --rules --since <дата влития>` через неделю после влития; база 0 из 42.
- На главной ветке правила начала по-прежнему требует только текст строки приказа: гейт начала судит ветку задачи.
- Остаток обхода низкой важности: сессия, которая читает часть `SKILL.md` в копии на главной ветке или без ветки (detached HEAD, нет git) и потом работает на ветке задачи, проходит требование начала — запись правил засчитывает часть файла для правил области.
- Правило пакета требует строку причины в уточнении для окна ревизии плана, а набор перед отправкой запрещает править уточнение после коммита плана: новая ревизия такого плана упрётся в оба правила.
- Каждый вызов инструмента проходит через гейт: медиана `dispatch-time` выросла с 2331 до 2423 мс, на 4 %.
