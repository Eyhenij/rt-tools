# Plan

**Task:** RT-3965 · **Branch:** RT-3965-start-context-rules-load
**Draft:** `docs/specs/agent-kit/proposed/start-context-rules-load/spec.md`
**Behaviour:** changes
**Причина:** вывод хуков старта уходит в файл, агент видит первые 2 КБ без приказа загрузить правила начала, а гейт требует их только на правке папки задачи и командах доставки — `.claude/rt-kit/gate-map.sh`, RT-3965

Работа вне эпика. Договорённость — `SC-AK-2331`…`SC-AK-2390`, она вливается последним этапом в
подобласти `start-output` и `rule-gate-start` и правит статьи действующих подобластей. Там же правится
сама договорённость, где решения этого плана с ней расходятся: карта хода и словарь уступают место
передаче, главная ветка читается и из профиля дерева.

Числа замеров пишутся в решения progress отдельной строкой на ключ, целиком, без пробелов внутри числа:
`- Замер предела хоста: 10000`. Проверки читают только такую строку.

## Points

- **A:** в этом дереве хуки старта отвечают одной склеенной строкой: 47 012 символов, 54 909 байт на
  этой ветке с планом и progress (замер диспетчером 2026-12-06). Харнесс кладёт такой ответ в файл и
  показывает сессии первые 2 КБ: список законов и начало словаря. Строки с приказом загрузить правила
  нет. Гейт требует `task-flow` и `task-delivery-loop` только на правке папки задачи и на командах
  ветки, задачи и пуша. Перед сжатием хук передачи пишет передачу и ничего не говорит итогу сжатия. Порог
  остановки окна (50 %) равен порогу автосжатия (50 %), поэтому страж окна с 40 % велит сворачивать
  сессию руками, а с 50 % отказывает каждому вызову раньше, чем приходит сжатие.
- **This task reaches:** в этом дереве на ветке задачи первая строка вывода старта велит загрузить
  `task-flow` и `task-delivery-loop`; вывод старта приходит в контекст целиком при каждом из четырёх
  запусков: «Где стоим» и передача — текстом в своих потолках, карта хода, законы, словарь, план и
  progress — текстом или путём по потолкам; первый вызов любого инструмента без правил начала отказан с
  их именами, и после сжатия — снова; сжатие приходит раньше порога остановки; в `CLAUDE.md` стоит
  строка приказа. Другие деревья получают это только выпуском пакета — отдельной задачей.
- **Sign:** вывод старта дерева при всех четырёх запусках не длиннее «предел хоста − запас» в единице
  замера, первая строка называет оба правила (шаги 11.6 и 11.7); живая сессия на ветке задачи: первый
  вызов отказан, оба правила загружены, после автосжатия — то же и прочитана передача (строки «успех»
  шагов 12.1 и 12.2); страж окна на 40 % говорит «Work on.». Видит владелец в первой же сессии после
  влития.
- **Milestone G of the epic:** нет: работа вне эпика.
- **Metric:** доля стартов на ветке задачи — запуск сессии и каждое сжатие, — в которых оба правила
  начала загружены до первого неотказанного вызова инструмента. Направление: вверх. Считает команда
  `node tools/session-time.mjs --rules` шага 3.1 по журналам `~/.claude/projects/<дерево>/*.jsonl`,
  раздельно ветка задачи и главная, запуск и сжатие; база снимается шагом 3.2 до первой правки пакета.
  Прежний ручной счёт недели до 2026-12-05 по всем 181 сессии: `task-flow` в первых трёх вызовах — 2,
  ни разу — 96, `task-delivery-loop` ни разу — 149, вывод старта в файле — 171. Внутри задачи метрика
  не перемеряется: свежих сессий с новым гейтом до влития нет. Вердикт даёт следующий отчёт той же
  командой по неделе после влития, и даёт его не исполнитель этой задачи.

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | `projects/agent-kit/assets/hooks/start-order.sh:rt_start_order_line` — печатает строку приказа первым местом старта и строку о сбое записи с прошлого старта. `projects/agent-kit/assets/hooks/facts-start.sh:rt_start_rules` — правила начала, которые дерево раскладывает, из `RT_TASK_FLOW_RULE` и `RT_START_RULES`. `projects/agent-kit/assets/hooks/facts-start.sh:rt_fact_main_branch` — главная ветка: `RT_MAIN_BRANCH` из окружения, затем строка профиля копии `cwd` текстом, затем указатель удалённой ветки, origin/main, origin/master, main; git идёт в копии `cwd`. `projects/agent-kit/assets/hooks/facts-start.sh:rt_takedown_tool` — один список снятия фона. `projects/agent-kit/assets/hooks/start-fit.sh:rt_start_fit` — часть старта в своём потолке или её путь. `projects/agent-kit/assets/hooks/gate-record.sh:rt_gate_record_has` — одно чтение записи загруженных правил для гейта и гарда входа из передачи. `projects/agent-kit/assets/hooks/skill-gate-start.sh:rt_gate_start` — отказ вызову на ветке задачи без правил начала, до карт гейта. `projects/agent-kit/assets/hooks/skill-gate-start.sh:rt_gate_area_tool` — один список инструментов с областью, его читают ранний выход и гейт. `projects/agent-kit/assets/hooks/answers.sh:rt_answer_places` — порядок ветвей старта по объявленному месту, `LC_ALL=C`. `projects/agent-kit/assets/hooks/answers.sh:rt_answer_merge` — объекты на старте, простой текст перед сжатием. `projects/agent-kit/assets/hooks/handoff-write.sh:rt_handoff_instructions` — указания итогу сжатия. `projects/agent-kit/src/lib/start-ceilings.ts:startCeilingProblems` — сумма потолков, разделителей и резерва против предела старта. `projects/agent-kit/src/lib/sync.ts:planSync` — раскладка отказывает по этой сумме. `projects/agent-kit/src/lib/config.ts:parseConfig` — настройка дерева `startLimit`. `projects/agent-kit/assets/checks/record-count.mjs:GATE_REASONS` — причина `start`. `tools/session-time-rules.mjs:rulesOf` — считает старты и загрузку правил начала по записям журнала; `tools/session-time.mjs:parseArgs` — флаг `--rules` |
| Dependencies | `skill-gate.sh` подключает `skill-gate-start.sh` первой строкой суждения, до карт; `answers.sh:rt_answer_places` заменяет сортировку ветвей в строке 345 `dispatch.sh` на месте, а не добавляет вторую; `skill-gate-start.sh`, `handoff-entry-guard.sh` и `start-order.sh` подключают `gate-record.sh`: он один знает путь записи и отметки незаписанной записи; `skill-gate-start.sh`, `start-order.sh`, `skill-gate-rearm.sh`, `owner-stop-call-guard.sh`, `git-guard-main.sh` и `handoff-write.sh` подключают `facts-start.sh`; хуки старта подключают `start-fit.sh`; `facts-start.sh`, `start-fit.sh` и `gate-record.sh` не подключают ничего — ни `facts.sh`, ни карты гейта, ни профиль; `owner-stop-call-guard.sh` при недоступном `rt_takedown_tool` пропускает снятие фона по `command -v`; `sync.ts` импортирует `start-ceilings.ts`, а тот не импортирует ничего; `session-time.mjs` импортирует `session-time-rules.mjs`, а тот не читает диска |
| Coupling | `projects/agent-kit/assets/hooks/dispatch.sh` исходящие 5 → 5; `projects/agent-kit/assets/hooks/answers.sh` исходящие 0 → 0; `projects/agent-kit/assets/hooks/skill-gate.sh` исходящие 7 → 8; `projects/agent-kit/assets/hooks/skill-gate-start.sh` исходящие 0 → 2; `projects/agent-kit/assets/hooks/facts-start.sh` исходящие 0 → 0; `projects/agent-kit/assets/hooks/start-fit.sh` исходящие 0 → 0; `projects/agent-kit/assets/hooks/gate-record.sh` исходящие 0 → 0; `projects/agent-kit/assets/hooks/start-order.sh` исходящие 0 → 3; `projects/agent-kit/assets/hooks/skill-gate-rearm.sh` исходящие 3 → 4; `projects/agent-kit/assets/hooks/handoff-write.sh` исходящие 3 → 4; `projects/agent-kit/assets/hooks/handoff-entry-guard.sh` исходящие 5 → 6; `projects/agent-kit/assets/hooks/owner-stop-call-guard.sh` исходящие 4 → 5; `projects/agent-kit/assets/hooks/git-guard-main.sh` исходящие 4 → 5; `projects/agent-kit/assets/hooks/turn-entry-load.sh` исходящие 2 → 3; `projects/agent-kit/assets/hooks/task-context-load.sh` исходящие 3 → 4; `projects/agent-kit/assets/hooks/glossary-load.sh` исходящие 1 → 2; `projects/agent-kit/assets/hooks/constitution-index.sh` исходящие 1 → 2; `projects/agent-kit/assets/hooks/main-run-context.sh` исходящие 1 → 2; `projects/agent-kit/assets/hooks/metric-send-start.sh` исходящие 2 → 2; `projects/agent-kit/src/lib/sync.ts` исходящие 15 → 16; `projects/agent-kit/src/lib/start-ceilings.ts` исходящие 0 → 0; `projects/agent-kit/src/lib/config.ts` исходящие 0 → 0; `projects/agent-kit/assets/checks/record-count.mjs` исходящие 0 → 0; `tools/session-time.mjs` исходящие 2 → 3; `tools/session-time-rules.mjs` исходящие 0 → 0; `projects/agent-kit/tests/start-output.test.sh` исходящие 0 → 1; `projects/agent-kit/tests/skill-gate-start.test.sh` исходящие 0 → 1; `projects/agent-kit/src/lib/start-ceilings.spec.ts` исходящие 0 → 1; `tools/tests/session-time-rules.test.sh` исходящие 0 → 1; `tools/tests/start-order-line.test.sh` исходящие 0 → 1; циклов нет, импортов мимо входа нет |
| Patterns | Таблица строк — `projects/agent-kit/assets/hooks/answers.sh:rt_answer_places`: место хука старта объявлено строкой заголовка, новый хук добавляет строку и не правит ветвь; отброшено: порядок по именам файлов, он не совпадает с нужным и переименование ломает `skip` деревьев. Information Expert — `projects/agent-kit/assets/hooks/facts-start.sh:rt_takedown_tool`: список снятия фона держит один модуль, его читают требование начала и гард остановки; отброшено: два списка, они расходятся на первом добавленном инструменте. Information Expert — `projects/agent-kit/assets/hooks/gate-record.sh:rt_gate_record_has`: путь и формат записи знает один файл; отброшено: седьмая копия пути записи в гарде входа. Pure Fabrication — `projects/agent-kit/src/lib/start-ceilings.ts:startCeilingProblems`: сумма потолков — функция заголовков и чисел без диска; отброшено: счёт внутри раскладки строками кода. Protected Variations — `projects/agent-kit/assets/hooks/skill-gate-start.sh:rt_gate_start`: требование начала стоит за одной точкой до карт, гейт меняется строкой вызова; отброшено: ветвь внутри `skill-gate.sh`, файл стоит на 495 строках из 500. Dependency Inversion — `tools/session-time-rules.mjs:rulesOf`: счёт получает записи аргументом и проверяется без журнала; отброшено: чтение файлов внутри счёта |
| Terms | вывод старта, потолок хука старта, предел старта, строка приказа, правила начала, требование начала, ветка задачи, указания сжатию — определены в разделе Terminology договорённости и переезжают в `docs/specs/agent-kit/start-output/spec.md` и `docs/specs/agent-kit/rule-gate-start/spec.md`; старт метрики — запуск сессии или сжатие, определён в шапке `tools/session-time-rules.mjs`; в словарь дерева слов не добавляется |
| Input | ввод хука старта четырьмя запусками, ввода перед сжатием и вызова инструмента: ветка задачи и главная, роль с `agent_id`, вызов без `session_id`, запись правил отсутствует, не пишется или стала писаться, отсоединённая голова, `cwd` другой копии и копии набора, главная ветка из окружения и из профиля, ручное и автоматическое сжатие, «Где стоим» под английским и русским заголовком и сверх потолка, словарь без раздела «Так не пишем»; журнал сессии: запуск, сжатие, отказанный вызов, загрузка инструментом правил и чтением `SKILL.md`, ветка задачи и главная, битая строка — названа и пропущена. SC-AK-2331…SC-AK-2390 (SC-AK-2358, SC-AK-2365, SC-AK-2366, SC-AK-2376, SC-AK-2384, SC-AK-2385, SC-AK-2387 и остальные), SC-AK-1252, `projects/agent-kit/tests/skill-gate-start.test.sh`, `projects/agent-kit/tests/start-output.test.sh`, `projects/agent-kit/tests/handoff-write.test.sh`, `projects/agent-kit/tests/dispatch.test.sh`, `projects/agent-kit/tests/task-context-load.test.sh`, `projects/agent-kit/tests/turn-entry-load.test.sh`, `projects/agent-kit/tests/skill-gate-rearm.test.sh`, `projects/agent-kit/tests/handoff-entry-guard.test.sh`, `projects/agent-kit/tests/record-count.test.sh`, `projects/agent-kit/tests/owner-stop-call-guard.test.sh`, `projects/agent-kit/tests/git-guard-main.test.sh`, `projects/agent-kit/src/lib/start-ceilings.spec.ts`, `projects/agent-kit/src/lib/sync.spec.ts`, `projects/agent-kit/src/lib/config.spec.ts`, `tools/tests/session-time-rules.test.sh`, `tools/tests/start-order-line.test.sh`; SC-AK-2340, SC-AK-2386 и SC-AK-2390 — живыми пробами этапа 1 и живой проверкой этапа 12 |
| Bounds | области гейта, слои и доставка правил области не меняются; формат записи загруженных правил и её место не меняются; предел доставки правила остаётся 10 000 символов; текст правил начала, законы и `task-flow-owner` не правятся; файл передачи и его место не меняются; приложения дерева не трогаются; страж окна не правится — меняется только порог дерева; профиль дерева остаётся источником главной ветки и читается текстом, не исполняется; `.claude/settings.local.json` владельца после проб совпадает побайтно; счётчик не печатает текста сообщений и ничего не пишет |
| Priority | порядок работы выше цены хода: отказ первого вызова стоит одного вызова и около 8,4 КБ правил, а без него сессия работает тридцать вызовов вслепую; передача выше карты хода, карта выше законов и словаря — в потолке уступает путём сначала то, что читается файлом; работа выше строгости там, где гейт не может судить — незаписываемая запись, нечитаемая ветка, вызов без `session_id` пропускаются, и сбой называется строкой |
| Budget | `projects/agent-kit/assets/hooks/dispatch.sh` до 499; `projects/agent-kit/assets/hooks/skill-gate.sh` до 499; `projects/agent-kit/assets/hooks/answers.sh` до 170; `projects/agent-kit/assets/hooks/handoff-write.sh` до 280; `projects/agent-kit/assets/hooks/task-context-load.sh` до 200; `projects/agent-kit/assets/hooks/turn-entry-load.sh` до 150; `projects/agent-kit/assets/hooks/glossary-load.sh` до 90; `projects/agent-kit/assets/hooks/constitution-index.sh` до 70; `projects/agent-kit/assets/hooks/main-run-context.sh` до 60; `projects/agent-kit/assets/hooks/metric-send-start.sh` до 45; `projects/agent-kit/assets/hooks/skill-gate-rearm.sh` до 80; `projects/agent-kit/assets/hooks/handoff-entry-guard.sh` до 80; `projects/agent-kit/assets/hooks/owner-stop-call-guard.sh` до 150; `projects/agent-kit/assets/hooks/git-guard-main.sh` до 139; `projects/agent-kit/src/lib/sync.ts` до 490; `projects/agent-kit/src/lib/config.ts` до 350; `projects/agent-kit/assets/checks/record-count.mjs` до 490; `tools/session-time.mjs` до 260; `projects/agent-kit/assets/hooks/start-order.sh` до 90; `projects/agent-kit/assets/hooks/facts-start.sh` до 120; `projects/agent-kit/assets/hooks/start-fit.sh` до 80; `projects/agent-kit/assets/hooks/gate-record.sh` до 60; `projects/agent-kit/assets/hooks/skill-gate-start.sh` до 220; `projects/agent-kit/src/lib/start-ceilings.ts` до 120; `tools/session-time-rules.mjs` до 160; `projects/agent-kit/tests/lib.sh` до 320; `projects/agent-kit/tests/dispatch.test.sh` до 495; `projects/agent-kit/tests/owner-stop-call-guard.test.sh` до 220; `projects/agent-kit/tests/git-guard-main.test.sh` до 70; `projects/agent-kit/tests/start-output.test.sh` до 450; `projects/agent-kit/tests/skill-gate-start.test.sh` до 480; `projects/agent-kit/src/lib/start-ceilings.spec.ts` до 160; `tools/tests/session-time-rules.test.sh` до 250; `tools/tests/start-order-line.test.sh` до 60; новых файлов кода: 12 (семь модулей и пять наборов); новых зависимостей: 0 |

## Task footprint

| What | Where |
| --- | --- |
| Specs (правится) | `docs/specs/agent-kit/proposed/start-context-rules-load/`, `docs/specs/agent-kit/start-output/`, `docs/specs/agent-kit/rule-gate-start/`, `docs/specs/agent-kit/turn-entry/`, `docs/specs/agent-kit/rule-gate/`, `docs/specs/agent-kit/rule-gate-delivery/`, `docs/specs/agent-kit/dispatch/`, `docs/specs/agent-kit/guards/`, `docs/specs/agent-kit/laws/`, `docs/specs/agent-kit/texts/`, `docs/specs/agent-kit/decision-table/`, `docs/specs/agent-kit/context-cost/`, `docs/specs/agent-kit/delivery-tree/` |
| Laws | `docs/constitution/work-conduct.md`, `docs/constitution/verifiability.md` |
| Rules | `.claude/skills/task-flow/`, `.claude/skills/task-delivery-loop/`, `.claude/skills/agent-kit-source/`, `.claude/skills/code-design-choose/`, `projects/agent-kit/assets/hooks/window-fill-guard.sh` |
| Code (правится) | `projects/agent-kit/assets/hooks/dispatch.sh`, `projects/agent-kit/assets/hooks/answers.sh`, `projects/agent-kit/assets/hooks/skill-gate.sh`, `projects/agent-kit/assets/hooks/skill-gate-start.sh`, `projects/agent-kit/assets/hooks/facts-start.sh`, `projects/agent-kit/assets/hooks/start-fit.sh`, `projects/agent-kit/assets/hooks/gate-record.sh`, `projects/agent-kit/assets/hooks/start-order.sh`, `projects/agent-kit/assets/hooks/skill-gate-rearm.sh`, `projects/agent-kit/assets/hooks/handoff-write.sh`, `projects/agent-kit/assets/hooks/handoff-entry-guard.sh`, `projects/agent-kit/assets/hooks/owner-stop-call-guard.sh`, `projects/agent-kit/assets/hooks/git-guard-main.sh`, `projects/agent-kit/assets/hooks/turn-entry-load.sh`, `projects/agent-kit/assets/hooks/task-context-load.sh`, `projects/agent-kit/assets/hooks/glossary-load.sh`, `projects/agent-kit/assets/hooks/constitution-index.sh`, `projects/agent-kit/assets/hooks/main-run-context.sh`, `projects/agent-kit/assets/hooks/metric-send-start.sh`, `projects/agent-kit/src/lib/sync.ts`, `projects/agent-kit/src/lib/start-ceilings.ts`, `projects/agent-kit/src/lib/config.ts`, `projects/agent-kit/assets/checks/record-count.mjs`, `tools/session-time.mjs`, `tools/session-time-rules.mjs` |
| Tests (правится) | `projects/agent-kit/tests/lib.sh`, `projects/agent-kit/tests/start-output.test.sh`, `projects/agent-kit/tests/skill-gate-start.test.sh`, `projects/agent-kit/tests/dispatch.test.sh`, `projects/agent-kit/tests/handoff-write.test.sh`, `projects/agent-kit/tests/task-context-load.test.sh`, `projects/agent-kit/tests/turn-entry-load.test.sh`, `projects/agent-kit/tests/skill-gate-rearm.test.sh`, `projects/agent-kit/tests/handoff-entry-guard.test.sh`, `projects/agent-kit/tests/record-count.test.sh`, `projects/agent-kit/tests/owner-stop-call-guard.test.sh`, `projects/agent-kit/tests/git-guard-main.test.sh`, `projects/agent-kit/src/lib/start-ceilings.spec.ts`, `projects/agent-kit/src/lib/sync.spec.ts`, `projects/agent-kit/src/lib/config.spec.ts`, `tools/tests/session-time-rules.test.sh`, `tools/tests/start-order-line.test.sh` |
| Tests run | `projects/agent-kit/tests/skill-gate.test.sh`, `projects/agent-kit/tests/skill-gate-design.test.sh`, `projects/agent-kit/tests/skill-gate-refusal.test.sh`, `projects/agent-kit/tests/hooks-silent-pass.test.sh`, `projects/agent-kit/tests/hooks-branch-limit.test.sh`, `projects/agent-kit/tests/hooks-time-limit.test.sh`, `projects/agent-kit/tests/hooks-broken-command.test.sh`, `projects/agent-kit/tests/night-ask-guard.test.sh`, `projects/agent-kit/tests/night-permission-guard.test.sh`, `projects/agent-kit/tests/dispatch-time.sh` |
| Package texts (правится) | `projects/agent-kit/assets/skills/agent-kit-extend.md`, `projects/agent-kit/assets/pitfalls/task-flow.2.md`, `projects/agent-kit/assets/pitfalls/agent-kit.md`, `projects/agent-kit/assets/checks/decision-table.json` |
| Layout (правится) | `.claude/hooks/`, `.claude/skills/agent-kit-extend/`, `.claude/skills/agent-kit/`, `.claude/skills/task-flow/`, `tools/record-count.mjs`, `tools/decision-table.json` |
| Tree (правится) | `CLAUDE.md`, `.claude/settings.json` |

## What counts as done

- Склеенный вывод старта дерева при запуске, продолжении, сжатии и очистке не длиннее «предел хоста −
  запас» в единице, которую записал замер; его первая строка называет `task-flow` и
  `task-delivery-loop`.
- Предел хоста измерен парой «целиком при N, в файл при N + δ», единица — пробой, где символы влезают, а
  байты нет; записано, действует ли предел на ответ или на событие, с учётом трёх команд старта
  локальных настроек.
- Передача стоит сразу после «Где стоим» и держит потолок не меньше 4 500 символов; карта хода, законы и
  словарь уступают путём раньше неё.
- Каждый хук старта объявляет место и потолок; раскладка отказывает сумме сверх предела старта и
  настройке дерева ниже суммы.
- На ветке задачи гейт отказывает первому вызову любого инструмента без правил начала и называет
  недостающие одним отказом; после сжатия и очистки — снова; роль, главная ветка, вызов без
  `session_id`, загрузка правила, снятие фона и запись progress не отказываются; сбой записи назван
  строкой в выводе следующего старта.
- Наборы гейта и диспетчера зелёные на ветке задачи, а не только на главной.
- Главная ветка читается из окружения, затем из профиля копии, затем по удалённой ветке; SC-AK-1252
  держится.
- Живая сессия на ветке задачи: первый вызов отказан, оба правила загружены; после автосжатия отказ
  повторился, правила загружены снова, передача прочитана — записано строками «успех».
- Порог остановки окна дерева выше порога автосжатия: на 40 % страж говорит «Work on.», на 55 % правку
  не отказывает.
- `node tools/session-time.mjs --rules` считает метрику, её база записана в progress.
- Указания итогу сжатия построены, если проба этапа 1 показала, что итог им следует; иначе отказ от них
  записан решением.
- `CLAUDE.md` несёт строку приказа, `.claude/settings.json` — `RT_START_RULES` со значением
  `task-delivery-loop`.
- Договорённость влита в `start-output`, `rule-gate-start` и действующие подобласти с номерами без
  изменений и с решениями этого плана; черновика больше нет, проверка спеков зелёная.

## Stages

### 1. Живые пробы хоста

Пробы ставятся в `.claude/settings.local.json`: перед первой правкой файл копируется в папку вне
дерева, после проб возвращается побайтно. Сессии запуска и продолжения запускает исполнитель
безоконным вызовом хоста из этой копии; сжатие и очистку, если безоконный вызов их не даёт, делает
владелец в терминале по просьбе исполнителя. Автосжатие пробы вызывается дёшево: сессия пробы
запускается с `CLAUDE_AUTOCOMPACT_PCT_OVERRIDE` в один-два процента. Итог сжатия «следует указаниям»,
когда запись итога сжатия в журнале сессии содержит метку пробы, путь передачи и строку приказа.

- **Steps:**
    1. Измерить пробным хуком старта с кириллицей длину N, при которой ответ приходит целиком, и записать строку «Замер предела хоста: N» с версией хоста
       Check: `sed -nE 's/^- Замер предела хоста: ([0-9]+)$/\1/p' docs/tasks/RT-3965-start-context-rules-load/progress.md` → >= 2000
    2. Измерить ближайшую длину, при которой ответ уходит в файл по отметке сохранённого вывода в журнале, и записать строку «Замер предела хоста сверх: N»
       Check: `awk '/^- Замер предела хоста: [0-9]+$/ { v = $0; sub(/.*: /, "", v); w = v } /^- Замер предела хоста сверх: [0-9]+$/ { v = $0; sub(/.*: /, "", v); o = v } END { print (w == "" || o == "" || o + 0 <= w + 0) ? 999999 : o - w }' docs/tasks/RT-3965-start-context-rules-load/progress.md` → <= 200
    3. Пробой, где символы влезают в предел, а байты нет, записать строку «Единица предела: символ» или «байт» и строку «Запас предела: N»
       Check: `awk '/^- Единица предела: (символ|байт)$/ { u++ } /^- Запас предела: [0-9]+$/ { v = $0; sub(/.*: /, "", v); m++; z = v } END { print (u == 1 && m == 1 && z + 0 >= 200) ? "ok" : "нет" }' docs/tasks/RT-3965-start-context-rules-load/progress.md` → /^ok$/
    4. Двумя пробными хуками старта рядом с тремя командами старта локальных настроек записать строку «Предел на: ответ» или «событие»
       Check: `sed -nE 's/^- Предел на: (ответ|событие)$/\1/p' docs/tasks/RT-3965-start-context-rules-load/progress.md` → /^(ответ|событие)$/
    5. Сжать сессию с пробным хуком перед сжатием, печатающим метку, автоматически и командой /compact с текстом владельца и записать строки «Замер сжатия: N» и «Итог несёт указания: да» или «нет»
       Check: `awk '/^- Итог несёт указания: (да|нет)$/ { a = 1 } /^- Замер сжатия: [0-9]+$/ { v = $0; sub(/.*: /, "", v); n = v } END { print (a ? n + 0 : 0) }' docs/tasks/RT-3965-start-context-rules-load/progress.md` → >= 2
    6. Задать в локальных настройках значение пробной переменной, отличное от общего и называющее разложенное правило, начать новую сессию и записать строку «Замер настроек: N» — сколько новых сессий его увидели
       Check: `sed -nE 's/^- Замер настроек: ([0-9]+)$/\1/p' docs/tasks/RT-3965-start-context-rules-load/progress.md` → >= 1
    7. Сменить значение посреди живой сессии и записать строку «Замер без перезапуска: N» — во скольких вызовах после смены новое значение подействовало
       Check: `sed -nE 's/^- Замер без перезапуска: ([0-9]+)$/\1/p' docs/tasks/RT-3965-start-context-rules-load/progress.md` → = 0
- **Readiness sign:** `Q-1` и `Q-4` закрыты записанными замерами; SC-AK-2390 подтверждён пробой;
  пробные хуки убраны, локальные настройки владельца возвращены побайтно.
- **Verified by:** `shasum -a 256 .claude/settings.local.json` — `9e08370d27c5093f9d4e01fb40a2baa90864b3de4dc84f7bbb6427acc92c173c`, как до проб.

### 2. Потолки частей старта

- **Steps:**
    1. Записать потолок передачи строкой «Потолок передачи: N» по разделам передач из истории
       Check: `sed -nE 's/^- Потолок передачи: ([0-9]+)$/\1/p' docs/tasks/RT-3965-start-context-rules-load/progress.md` → >= 4500
    2. Записать потолки остальных частей, резерв диспетчера и строку «Сумма потолков: N» в единице замера, так что законы и словарь уступают путём первыми, а карта хода — раньше передачи
       Check: `awk '/^- Замер предела хоста: [0-9]+$/ { v = $0; sub(/.*: /, "", v); l = v } /^- Запас предела: [0-9]+$/ { v = $0; sub(/.*: /, "", v); m = v } /^- Сумма потолков: [0-9]+$/ { v = $0; sub(/.*: /, "", v); s = v } END { print (l == "" || m == "" || s == "") ? -1 : l - m - s }' docs/tasks/RT-3965-start-context-rules-load/progress.md` → >= 0
- **Readiness sign:** `Q-2` закрыт числами: сумма потолков не больше «предел хоста − запас».
- **Verified by:** `sed -nE 's/^- Сумма потолков: ([0-9]+)$/\1/p' docs/tasks/RT-3965-start-context-rules-load/progress.md` — одно число.

### 3. Счётчик метрики

- **Steps:**
    1. Добавить флаг --rules в session-time.mjs: старты по ветке задачи и главной, запуску и сжатию, с правилами начала до первого неотказанного вызова
       Check: `set -o pipefail; bash tools/tests/session-time-rules.test.sh | sed -nE 's/^.*: ([0-9]+) ok, 0 failures$/\1/p'` → >= 6
    2. Снять базу метрики по журналам дерева и записать её строкой «База метрики: M из N» с выводом счётчика
       Check: `sed -nE 's/^- База метрики: [0-9]+ из ([0-9]+)$/\1/p' docs/tasks/RT-3965-start-context-rules-load/progress.md` → >= 1
- **Readiness sign:** метрику считает команда, база записана до первой правки пакета; флаг описан в
  `CLAUDE.md` рядом с остальными флагами `session:time`.
- **Verified by:** `bash tools/tests/session-time-rules.test.sh` — «0 failures» в последней строке.

### 4. Пороги окна дерева

- **Steps:**
    1. Поднять RT_WINDOW_STOP_PCT в env настроек дерева до 60, выше порога автосжатия, чтобы на 40 % страж говорил продолжать работу
       Check: `set -o pipefail; d="$(mktemp -d)"; printf '%s\n' '{"type":"assistant","message":{"usage":{"input_tokens":400000,"cache_creation_input_tokens":0,"cache_read_input_tokens":0,"output_tokens":0}}}' > "$d/t.jsonl"; printf '{"session_id":"plan-check-window","hook_event_name":"PostToolUse","transcript_path":"%s"}' "$d/t.jsonl" | env $(jq -r '.env | to_entries[] | "\(.key)=\(.value)"' .claude/settings.json) TMPDIR="$d/" CLAUDE_PROJECT_DIR="$PWD" .claude/hooks/window-fill-guard.sh | jq -r .hookSpecificOutput.additionalContext` → /Work on\.$/
    2. Проверить, что на 55 % окна страж не отказывает правке до прихода сжатия
       Check: `set -o pipefail; d="$(mktemp -d)"; printf '%s\n' '{"type":"assistant","message":{"usage":{"input_tokens":550000,"cache_creation_input_tokens":0,"cache_read_input_tokens":0,"output_tokens":0}}}' > "$d/t.jsonl"; printf '{"session_id":"plan-check-window","hook_event_name":"PreToolUse","tool_name":"Edit","tool_input":{"file_path":"projects/agent-kit/assets/hooks/dispatch.sh"},"transcript_path":"%s"}' "$d/t.jsonl" | env $(jq -r '.env | to_entries[] | "\(.key)=\(.value)"' .claude/settings.json) TMPDIR="$d/" CLAUDE_PROJECT_DIR="$PWD" .claude/hooks/window-fill-guard.sh | jq -rs 'map(.hookSpecificOutput.permissionDecision) | first // "pass"'` → `pass`
- **Readiness sign:** автосжатие на 50 % приходит раньше порога остановки; страж между 40 и 60 %
  велит работать дальше, а отказ остаётся страховкой на 60 %.
- **Verified by:** `jq -r '.env.RT_WINDOW_STOP_PCT' .claude/settings.json` — `60`.

### 5. Общие факты пакета

- **Steps:**
    1. Убрать встроенную цепочку главной ветки из git-guard-main.sh
       Check: `grep -q 'for candidate in main master' projects/agent-kit/assets/hooks/git-guard-main.sh` → exit 1
    2. Читать главную ветку в rt_fact_main_branch из окружения, затем строкой профиля копии cwd, затем по удалённой ветке
       Check: `set -o pipefail; bash projects/agent-kit/tests/git-guard-main.test.sh | sed -nE 's/^.*: ([0-9]+) ok, 0 провалов$/\1/p'` → >= 5
    3. Убрать встроенный список снятия фона из гарда остановки владельца
       Check: `grep -qE '^[^#]*KillShell' projects/agent-kit/assets/hooks/owner-stop-call-guard.sh` → exit 1
    4. Читать список снятия фона из rt_takedown_tool с запасным выходом при его отсутствии
       Check: `set -o pipefail; bash projects/agent-kit/tests/owner-stop-call-guard.test.sh | sed -nE 's/^.*: ([0-9]+) ok, 0 провалов$/\1/p'` → >= 72
- **Readiness sign:** главная ветка и список снятия фона читаются одной функцией каждый; SC-AK-1252 и
  SC-AK-2387 держатся; гард остановки не грузит `facts.sh`.
- **Verified by:** `bash projects/agent-kit/tests/git-guard-main.test.sh` — «0 провалов» в последней строке.

### 6. Наборы не зависят от ветки

- **Steps:**
    1. Давать входам наборов cwd копии набора на её главной ветке через RT_TEST_CWD в lib.sh
       Check: `grep -q 'RT_TEST_CWD' projects/agent-kit/tests/lib.sh` → exit 0
- **Readiness sign:** вход `input_cmd` больше не несёт `cwd` рабочей копии; наборы гейта судят ветку
  копии набора.
- **Verified by:** `bash projects/agent-kit/tests/skill-gate.test.sh` — «0 провалов» в последней строке.

### 7. Диспетчер: места и объекты

- **Steps:**
    1. Объявить место и потолок строкой rt-start в заголовке каждого из семи хуков старта
       Check: `set -o pipefail; grep -l '^# rt-start:' projects/agent-kit/assets/hooks/*.sh | wc -l` → >= 7
    2. Упорядочить ветви старта по месту побайтно и отвечать на старте объектами с полем контекста
       Check: `set -o pipefail; bash projects/agent-kit/tests/dispatch.test.sh | sed -nE 's/^.*: ([0-9]+) ok, 0 провалов$/\1/p'` → >= 69
- **Readiness sign:** на событии старта ветви идут по объявленному месту при любой локали, ветвь без
  места — после всех с местом, ответ простым текстом больше не съезжает за объекты.
- **Verified by:** `bash projects/agent-kit/tests/dispatch.test.sh` — «0 провалов» в последней строке.

### 8. Вывод старта

- **Steps:**
    1. Написать хук start-order.sh со строкой приказа первым местом для ветки задачи, главной и дерева без гейта
       Check: `set -o pipefail; bash projects/agent-kit/tests/start-output.test.sh | sed -nE 's/^.*: ([0-9]+) ok, 0 провалов$/\1/p'` → >= 5
    2. Давать «Где стоим» в потолке, план, progress и разбор путями, список других папок с пределом
       Check: `set -o pipefail; bash projects/agent-kit/tests/task-context-load.test.sh | sed -nE 's/^.*: ([0-9]+) ok, 0 провалов$/\1/p'` → >= 16
    3. Давать передачу сразу после «Где стоим» текстом в потолке и путём сверх него, а карту хода после неё текстом в потолке и путём сверх него
       Check: `set -o pipefail; bash projects/agent-kit/tests/turn-entry-load.test.sh | sed -nE 's/^.*: ([0-9]+) ok, 0 провалов$/\1/p'` → >= 33
    4. Давать словарь путями и разделом «Так не пишем» в потолке, индекс законов сверх потолка путём папки
       Check: `set -o pipefail; bash projects/agent-kit/tests/start-output.test.sh | sed -nE 's/^.*: ([0-9]+) ok, 0 провалов$/\1/p'` → >= 9
    5. Считать сумму потолков, разделителей и резерва против предела старта
       Check: `set -o pipefail; pnpm exec jest -c projects/agent-kit/jest.config.ts projects/agent-kit/src/lib/start-ceilings.spec.ts 2>&1 | sed -nE 's/^Tests: +([0-9]+) passed.*/\1/p'` → >= 4
    6. Читать настройку startLimit и отказывать в planSync сумме сверх предела и настройке ниже суммы
       Check: `set -o pipefail; pnpm exec jest -c projects/agent-kit/jest.config.ts projects/agent-kit/src/lib/sync.spec.ts projects/agent-kit/src/lib/config.spec.ts 2>&1 | sed -nE 's/^Tests: +([0-9]+) passed.*/\1/p'` → >= 9
    7. Проверить порядок частей, независимость от локали и предел на настоящих хуках старта
       Check: `set -o pipefail; bash projects/agent-kit/tests/start-output.test.sh | sed -nE 's/^.*: ([0-9]+) ok, 0 провалов$/\1/p'` → >= 13
- **Readiness sign:** склеенный вывод старта на ветке с планом, progress, передачей и словарём во много
  раз больше предела короче предела старта; передача приходит текстом до карты хода; каждая часть сверх
  потолка дана путём; сумма потолков проверяется раскладкой.
- **Verified by:** `bash projects/agent-kit/tests/start-output.test.sh` — «0 провалов» в последней строке.

### 9. Требование начала в гейте

- **Steps:**
    1. Объявить гейт на всех инструментах
       Check: `grep -q '^# rt-hook: PreToolUse \.\*$' projects/agent-kit/assets/hooks/skill-gate.sh` → exit 0
    2. Читать запись правил одной функцией gate-record.sh в гейте и в гарде входа из передачи, только запись
       Check: `set -o pipefail; bash projects/agent-kit/tests/handoff-entry-guard.test.sh | sed -nE 's/^.*: ([0-9]+) ok, 0 провалов$/\1/p'` → >= 12
    3. Написать skill-gate-start.sh: отказ любому вызову на ветке задачи без правил начала одним отказом с обоими именами и его исключения
       Check: `set -o pipefail; bash projects/agent-kit/tests/skill-gate-start.test.sh | sed -nE 's/^.*: ([0-9]+) ok, 0 провалов$/\1/p'` → >= 22
    4. Оставлять отметку незаписанной записи и печатать о ней строку в выводе следующего старта
       Check: `set -o pipefail; bash projects/agent-kit/tests/start-output.test.sh | sed -nE 's/^.*: ([0-9]+) ok, 0 провалов$/\1/p'` → >= 14
    5. Называть правила начала первыми в строке перезарядки и отказывать первому вызову после сжатия
       Check: `set -o pipefail; bash projects/agent-kit/tests/skill-gate-rearm.test.sh | sed -nE 's/^.*: ([0-9]+) ok, 0 провалов$/\1/p'` → >= 20
    6. Добавить причину start в GATE_REASONS счёта записи
       Check: `set -o pipefail; bash projects/agent-kit/tests/record-count.test.sh | sed -nE 's/^.*: ([0-9]+) ok, 0 провалов$/\1/p'` → >= 38
    7. Прогнать на ветке задачи десять наборов гейта и диспетчера одним прогоном вне plan-run и записать строку «Наборы на ветке задачи зелёные: N»
       Check: `sed -nE 's/^- Наборы на ветке задачи зелёные: ([0-9]+)$/\1/p' docs/tasks/RT-3965-start-context-rules-load/progress.md` → >= 10
- **Readiness sign:** первый вызов на ветке задачи отказан одним отказом с именами недостающих правил,
  после сжатия — снова; роль, главная ветка, вызов без `session_id`, загрузка правила, снятие фона и
  запись progress проходят; отказ записан с причиной `start`; гард входа из передачи называет оба
  правила; наборы гейта и диспетчера зелёные на ветке задачи; медиана `dispatch-time.sh` записана в
  progress рядом с прежней.
- **Verified by:** `bash projects/agent-kit/tests/dispatch-time.sh` — строка «median N ms»; `for t in skill-gate skill-gate-design skill-gate-refusal skill-gate-start hooks-branch-limit hooks-silent-pass hooks-time-limit hooks-broken-command night-ask-guard night-permission-guard; do bash projects/agent-kit/tests/$t.test.sh | tail -n 1; done` — десять строк «0 провалов»; прогон идёт около 9 минут и потому стоит вне plan-run.

### 10. Указания итогу сжатия

Этап строится, только если проба 1.5 записала «Итог несёт указания: да». Иначе он снимается решением в
progress со словами «отказ от» и причиной, сценарии `SC-AK-2331`…`SC-AK-2334` и `SC-AK-2385` уходят
из договорённости на этапе 13, а приказ несут строка `CLAUDE.md` и вывод старта.

- **Steps:**
    1. Отвечать из handoff-write.sh указаниями итогу сжатия с путём передачи, состоянием и приказом
       Check: `set -o pipefail; bash projects/agent-kit/tests/handoff-write.test.sh | sed -nE 's/^.*: ([0-9]+) ok, 0 провалов$/\1/p'` → >= 35
    2. Склеивать ответы перед сжатием простым текстом при любом числе ветвей
       Check: `set -o pipefail; bash projects/agent-kit/tests/dispatch.test.sh | sed -nE 's/^.*: ([0-9]+) ok, 0 провалов$/\1/p'` → >= 70
- **Readiness sign:** указания открываются приказом, держатся своего потолка, одинаковы для ручного и
  автоматического сжатия, под набором перед отправкой называют файл вне дерева и не уходят в системное
  сообщение.
- **Verified by:** `bash projects/agent-kit/tests/handoff-write.test.sh` — «0 провалов» в последней строке.

### 11. Дерево и тексты пакета

- **Steps:**
    1. Описать строку приказа дерева и RT_START_RULES в паттерне agent-kit-extend
       Check: `grep -q 'RT_START_RULES' projects/agent-kit/assets/skills/agent-kit-extend.md` → exit 0
    2. Убрать из текстов пакета слова о словаре целиком в контексте при старте
       Check: `grep -qE 'goes into the context whole|into the context in full' projects/agent-kit/assets/pitfalls/task-flow.2.md projects/agent-kit/assets/pitfalls/agent-kit.md` → exit 1
    3. Записать RT_START_RULES со значением task-delivery-loop в env настроек дерева
       Check: `jq -er '.env.RT_START_RULES' .claude/settings.json` → `task-delivery-loop`
    4. Записать строку приказа в корневой CLAUDE.md
       Check: `grep -qE 'load the rules .task-flow. and .task-delivery-loop.' CLAUDE.md` → exit 0
    5. Проверить набором дерева строку приказа в CLAUDE.md и её описание в паттерне
       Check: `set -o pipefail; bash tools/tests/start-order-line.test.sh | sed -nE 's/^.*: ([0-9]+) ok, 0 failures$/\1/p'` → >= 2
    6. Разложить пакет в дерево так, чтобы первая строка вывода старта называла оба правила
       Check: `set -o pipefail; printf '%s' '{"session_id":"plan-check-start","source":"startup","hook_event_name":"SessionStart"}' | RT_KIT_TEST=1 RT_START_RULES="$(jq -r .env.RT_START_RULES .claude/settings.json)" CLAUDE_PROJECT_DIR="$PWD" .claude/hooks/dispatch.sh SessionStart | jq -r .hookSpecificOutput.additionalContext | sed -n 1p` → /task-flow.*task-delivery-loop/
    7. Уложить вывод старта дерева при всех четырёх запусках в предел хоста за вычетом запаса в единице замера
       Check: `set -o pipefail; for s in startup resume compact clear; do printf '{"session_id":"plan-check-start","source":"%s","hook_event_name":"SessionStart"}' "$s" | RT_KIT_TEST=1 RT_START_RULES="$(jq -r .env.RT_START_RULES .claude/settings.json)" CLAUDE_PROJECT_DIR="$PWD" .claude/hooks/dispatch.sh SessionStart | jq -r '.hookSpecificOutput.additionalContext | "\(length) \(utf8bytelength)"'; done | awk 'NR == FNR { if ($1 + 0 > c) c = $1 + 0; if ($2 + 0 > b) b = $2 + 0; next } /^- Замер предела хоста: [0-9]+$/ { v = $0; sub(/.*: /, "", v); l = v } /^- Запас предела: [0-9]+$/ { v = $0; sub(/.*: /, "", v); m = v } /^- Единица предела: байт$/ { u = "b" } END { print (l == "" || m == "") ? -1 : l - m - (u == "b" ? b : c) }' - docs/tasks/RT-3965-start-context-rules-load/progress.md` → >= 0
- **Readiness sign:** разложенный пакет и настройки дерева дают на ветке задачи вывод старта в пределе
  при каждом запуске, с приказом первой строкой; `CLAUDE.md` несёт ту же строку; раскладка сверена.
- **Verified by:** `pnpm run agent-kit:check` — код 0, расхождений раскладки нет.

### 12. Живая проверка

- **Steps:**
    1. Начать живую сессию на ветке задачи и по её журналу записать строку «Живой старт: успех», если ответ старта не сохранён в файл, первый вызов отказан, затем загружены оба правила начала, затем вызов прошёл
       Check: `grep -c '^- Живой старт: успех' docs/tasks/RT-3965-start-context-rules-load/progress.md` → >= 1
    2. Довести живую сессию до автосжатия и по журналу записать строку «Живое сжатие: успех», если после сжатия первый вызов отказан, оба правила загружены снова и прочитана передача
       Check: `grep -c '^- Живое сжатие: успех' docs/tasks/RT-3965-start-context-rules-load/progress.md` → >= 1
- **Readiness sign:** SC-AK-2340, SC-AK-2367 и SC-AK-2386 подтверждены живой сессией; вывод счётчика
  `--rules` по её журналу записан рядом со строками «успех».
- **Verified by:** `grep -cE '^- Живо(й старт|е сжатие): успех' docs/tasks/RT-3965-start-context-rules-load/progress.md` — не меньше 2.

### 13. Влитие договорённости

- **Steps:**
    1. Создать подобласть start-output со сценариями указаний сжатию и вывода старта под прежними номерами
       Check: `grep -q 'SC-AK-2331' docs/specs/agent-kit/start-output/scenarios.md` → exit 0
    2. Создать подобласть rule-gate-start со сценариями требования начала под прежними номерами
       Check: `grep -q 'SC-AK-2358' docs/specs/agent-kit/rule-gate-start/scenarios.md` → exit 0
    3. Записать в start-output решения плана: карта хода и словарь в потолке, сверх него путём, передача сразу после «Где стоим»
       Check: `grep -q 'the map stands in the start output whole' docs/specs/agent-kit/start-output/scenarios.md` → exit 1
    4. Поправить статьи и сценарии turn-entry, rule-gate, rule-gate-delivery, dispatch, guards, laws, texts, decision-table, context-cost и delivery-tree, главную ветку из окружения и профиля
       Check: `grep -q 'goes into the context whole at every launch' docs/specs/agent-kit/texts/spec.md` → exit 1
    5. Добавить строку хука приказа в таблицу решений пакета
       Check: `grep -q 'start-order.sh' projects/agent-kit/assets/checks/decision-table.json` → exit 0
    6. Убрать черновик договорённости и пройти проверки спеков
       Check: `test ! -d docs/specs/agent-kit/proposed/start-context-rules-load && node tools/check-specs.mjs && node tools/check-spec-coverage.mjs` → exit 0
- **Readiness sign:** номера `SC-AK-2331`…`SC-AK-2390` стоят в действующих спеках с решениями этого
  плана, каждый назван в наборе или помечен «Not covered», черновик удалён, проверки спеков и покрытия
  зелёные.
- **Verified by:** `node tools/check-specs.mjs` — код 0.

## What this work does not do

- Не выпускает пакет и не поднимает его версию в других деревьях: это отдельная задача после влития,
  её заводит главный агент.
- Не перемеряет метрику на свежих сессиях: это делает следующий отчёт командой `--rules` по неделе
  после влития, не исполнитель этой задачи.
- Не считает в цене входа каждый хук старта (`ENTRY_HOOKS` в `projects/agent-kit/src/lib/cost.ts`):
  сценария договорённости на это нет, правка уходит в статью `context-cost` как открытый вопрос.
- Не убирает `RT_MAIN_BRANCH` из профиля пакета и дерева: профиль остаётся вторым источником.
- Не разбирает остальные записи приёмника той же недели: каждая идёт своей сортировкой.
- Не правит правило `task-flow-owner` — владелец вынес его из работы — и текст правил начала.
- Не правит законы и страж окна: `work-conduct` уже требует нужного, страж верен, неверен порог дерева.
- Не пишет итог сжатия сверх указаний: его пишет хост.
- Не чинит дерево, в котором запись диспетчера на вызове инструмента сужена `matcher` руками.
