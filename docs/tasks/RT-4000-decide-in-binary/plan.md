# Plan

**Task:** RT-4000 · **Branch:** RT-4000-decide-in-binary
**Draft:** `docs/specs/agent-kit/proposed/decide-in-binary/spec.md`
**Behaviour:** changes
**Причина:** каждая проверка, которая решает через таблицу или спрашивает движок, запускает node и десяток `jq`: разрешённый вызов `rt_decide` стоит 7 `jq`, 1 git и 1 node, решатель на каждом вызове разбирает таблицу в 4,1 МБ, а `stop` и `guard` поднимают node с моделью потока — источник: `docs/plans/fast-kit-engine.md`, точки A и B3, по слову владельца в RT-3988 «чтобы проверки и команды запускались максимально быстро» и выбору «Без verdict» в `docs/tasks/RT-4000-decide-in-binary/grill.md`

## Points

- **A:** `node tools/check-kit-speed.mjs` на этом дереве 08.12: Bash 1,106 с, Edit 0,661 с, Stop 1,376 с,
  171 запуск node, `jq` и `sed` на событиях; разрешённый вызов `rt_decide` — 0,06 с, отказ — 0,11…0,12 с,
  `task-flow-script.mjs stop` — 0,05…0,06 с, `guard` на правке — 0,08 с (по пять запусков). Решатель,
  `stop` и `guard` живут на node, вызов решателя из хука собирает запрос и ответ через `jq`.
- **This task reaches:** решатель с его вызовом из хука, подкоманды `stop` и `guard` исполняет
  бинарник `rt-kit`; разрешённый вызов `rt_decide`, `stop` и `guard` из хуков не запускают ни node, ни
  `jq`, ни `sed` вне названных передач движку; ответы хуков прежние слово в слово; без бинарника,
  который отвечает пробе, работает сегодняшняя программа на node.
- **Sign:** `bash projects/agent-kit/tests/decide-binary.test.sh` — последняя строка «0 провалов»;
  сценарии SC-AK-2453, SC-AK-2454, SC-AK-2465, SC-AK-2491, SC-AK-2492 и SC-AK-2493 с подставными
  `node`, `jq`, `sed` и `git` в `PATH` не видят ни одного запуска node, `jq` и `sed` вне названных
  исключений — через хуки и в разложенном дереве; `node tools/check-kit-speed.mjs --row count` на этом
  дереве — не больше 150 запусков (было 171), числа строк bash, edit и stop до и после записаны в ход
  работы; видят владелец и CI заявок.
- **Milestone G of the epic:** любое событие в этом дереве, кроме команд отправки и выпуска,
  проверяется не дольше 0,05 с, не запуская node, `jq` и `sed` (`docs/plans/fast-kit-engine.md`,
  точка G).
- **Metric:** запуски node, `jq` и `sed` на разрешённом вызове `rt_decide` — вниз, база 7 `jq` и 1 node
  (0,06 с), цель 0 и не больше одного git; счёт `check-kit-speed --row count` дерева — вниз, база 171.

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | `projects/agent-kit/rust/src/decide_table.rs:Table` — таблица из файла: строки, хуки и слова ночи, состояния только под переворотом, пробы и `says` пропускаются без разбора; `projects/agent-kit/rust/src/decide_walk.rs:decide` — обход таблицы как в `decide.mjs`: строка по фактам, соседи до глубины три, слоты, ночь; `projects/agent-kit/rust/src/action_of.rs:actions_of` — классы вызова как в `action-of.mjs`, классы содержимого считаются, только когда у хука есть их строка; `projects/agent-kit/rust/src/prose.rs:dirty` — проверка прозы для класса `write_dirty_md` с запретами дерева из `.claude/rt-kit/checks.json`; `projects/agent-kit/rust/src/js_regex.rs:JsRegex` — выражение JS как выражение `regex`: заглядывания по краям и в середине, класс `[^]`, обратная ссылка на именованную группу и ленивые повторы сверяются руками, классы `\s`, `\b`, `\w` в смысле JS; `projects/agent-kit/rust/src/decide_cli.rs:run` — подкоманда `decide`: аргументы, ввод со входного потока, общие параметры с ленивым git, признак окна, форма ответа по событию, код решения, `--each` для сверки, `--probe`; `projects/agent-kit/rust/src/places.rs:Places` — где лежат таблица, движок, описание, надстройка и настройки проверок, один `git rev-parse` на корень, каталог git, общий каталог и ветку; `projects/agent-kit/rust/src/flow_syntax.rs:parse` — язык описания хода работы в данные, ошибки слово в слово; `projects/agent-kit/rust/src/flow_override.rs:merge` — надстройка дерева поверх описания пакета, как `mergeOverride` и `placeStates`; `projects/agent-kit/rust/src/flow_model.rs:build` — описание с надстройкой: принять, отказать или передать движку, как `buildModel`; `projects/agent-kit/rust/src/owner_words.rs:words` — слова владельца из записи разговора, как источник `owner` движка и `typedOf`; `projects/agent-kit/rust/src/owner_stop.rs:stop_stands` — остановка владельца, как `stopStands` меры `owner`; `projects/agent-kit/rust/src/flow_cli.rs:stop` и `projects/agent-kit/rust/src/flow_cli.rs:guard` — подкоманды, вывод сбоя как сегодня и передача движку; `projects/agent-kit/rust/src/guard_run.rs:context` — вызов из ввода хука и контекст решения: ветка, ключ, каталог отметок, чтение файлов и коммитов, слияние проверенной базы; `projects/agent-kit/rust/src/guard_rules.rs:judge_call` — решения о правке хода, плана эпика, надстройки и охраняемых файлов; `projects/agent-kit/rust/src/shell_words.rs:commands` — простые команды строки оболочки и литералы скрипта; `projects/agent-kit/rust/src/guard_shell.rs:judge_shell` — решение о команде оболочки; `projects/agent-kit/rust/src/plan_steps.rs:steps_of_plan` — шаги плана и хода, правки владельца, номера сценариев; `projects/agent-kit/rust/src/approval.rs:approval_fault` — держит ли отметка одобрения текст плана; `projects/agent-kit/rust/src/sha256.rs:digest` — отпечаток плана; `projects/agent-kit/rust/src/merge_block.rs:resolves_block` — разрешение блока слияния; `projects/agent-kit/assets/hooks/binary.sh:rt_kit_bin` — где бинарник и служит ли он: порядок договорённости, проба подкоманды, ответ пробы в метке на путь бинарника и подкоманду под кэшем корня хуков, которой верят, пока она новее бинарника, а ответ строкой использования снимает метку и зовёт прежнюю программу на node; `projects/agent-kit/assets/hooks/decide.sh` — вызов решателя одним запуском бинарника, без бинарника прежний путь на node |
| Dependencies | `main.rs` зовёт `decide_cli`, `flow_cli` и `dispatch`; `decide_cli` берёт `places`, `decide_table`, `decide_walk`; `decide_walk` берёт `action_of`; `action_of` берёт `prose`; `prose`, `owner_stop` и `guard_rules` берут `js_regex`; `flow_cli` берёт `places`, `flow_model`, `owner_words`, `owner_stop`, `guard_run`; `flow_model` берёт `flow_syntax` и `flow_override`; `guard_run` берёт `guard_rules` и `merge_block`; `guard_rules` берёт `guard_shell`, `plan_steps`, `approval`; `guard_shell` берёт `shell_words`; `approval` берёт `owner_words` и `sha256`; ни один новый модуль не зовёт `dispatch.rs` и `answers.rs`, `dispatch.rs` не растёт; крейт берёт `serde_json`, `serde` с выводом и `regex`; `decide.sh`, `conscience-guard.sh` и `flow-step-guard.sh` подключают `binary.sh`; `dispatch.sh` своего поиска бинарника не меняет |
| Coupling | `projects/agent-kit/assets/hooks/decide.sh` исходящие 5 → 6; `projects/agent-kit/assets/hooks/conscience-guard.sh` исходящие 7 → 8; `projects/agent-kit/assets/hooks/flow-step-guard.sh` исходящие 5 → 6; `projects/agent-kit/assets/hooks/binary.sh` исходящие 0 → 0; `projects/agent-kit/tests/decide-binary.test.sh` исходящие 0 → 2; `projects/agent-kit/tests/decide.test.sh` исходящие 2 → 2; модули крейта `projects/agent-kit/rust/src/` проверка связности не читает: связи крейта названы строкой зависимостей |
| Patterns | Strategy — `projects/agent-kit/rust/src/decide_cli.rs:FORMS`, форма ответа и код по событию — строка таблицы, а не цепочка условий; отвергнуто: ветвление как в `decide.sh`. Proxy — `projects/agent-kit/rust/src/flow_cli.rs:hand_off`, путь, который бинарник не судит сам, целиком уходит движку на node с тем же вводом, ответ и код печатаются слово в слово; отвергнуто: переносить в бинарник измерители дерева и уборку сломанного прогона. Adapter — `projects/agent-kit/rust/src/js_regex.rs:JsRegex`, выражения JS с заглядыванием назад переменной длины (`BANS` меры `owner`, `APPROVING` источника `owner`), обратной ссылкой (`TEMP_PATH`) и классом `[^]` исполняет `regex` со сверкой руками; отвергнуто: `fancy-regex` — заглядывание назад переменной длины он не умеет, ручная сверка нужна всё равно. Lazy Load — `projects/agent-kit/rust/src/decide_table.rs:Table`, разбор только нужных ключей таблицы без проб и состояний; отвергнуто: `serde_json::Value` всей таблицы на каждом вызове |
| Terms | решатель, вызов решателя, запись отказа, ночь движка, правка строки состояния, подставная программа, передача — в договорённости `docs/specs/agent-kit/proposed/decide-in-binary/spec.md`; новых слов план не вводит |
| Input | из хука: аргументы `rt_decide` и ввод хука на входном потоке бинарника, без шестого аргумента — `RT_HOOK_INPUT`, ввод и ночь не JSON — null, факты и параметры не JSON — пропуск; из таблицы: файл с заголовком раскладки или без, не JSON — пропуск; из записи разговора: строка не JSON пропускается, записи нет — слов владельца нет; из описания: пакет с надстройкой, надстройка не собирается — описание пакета; чужой измеритель или источник, свой `measure/` дерева, сломанный прогон, правка строки состояния — передача движку; ввод `stop` и `guard` не JSON — выход 1 без вывода; бинарник без ответа на пробу — прежняя программа на node. Сценарии договорённости SC-AK-2453…SC-AK-2502; `projects/agent-kit/tests/decide-binary.test.sh` |
| Bounds | ни один ответ, отказ, код и строка записи не меняются; вызов `rt_decide` в 42 хуках не меняется; запись отказа, ночь движка, правка строки состояния, суд записи плана и числа окна остаются на месте до RT-4008; таблица читается из файла на каждом решении, бинарник её не несёт; `decide.mjs` и `action-of.mjs` остаются библиотекой обхода; бинарник без ответа на пробу не используется, работает прежняя программа на node; бинарник читает `.git` только через git, запись сломанного прогона — по пути, который назвал git; `verdict` не трогается |
| Priority | ответ слово в слово над скоростью: в сомнении путь уходит движку на node, а не судится бинарником; пропуск при сбое решателя над строгостью, как требует спецификация таблицы |
| Budget | `projects/agent-kit/rust/src/decide_table.rs` до 150 строк; `projects/agent-kit/rust/src/decide_walk.rs` до 300 строк; `projects/agent-kit/rust/src/action_of.rs` до 250 строк; `projects/agent-kit/rust/src/prose.rs` до 220 строк; `projects/agent-kit/rust/src/js_regex.rs` до 300 строк; `projects/agent-kit/rust/src/decide_cli.rs` до 280 строк; `projects/agent-kit/rust/src/places.rs` до 180 строк; `projects/agent-kit/rust/src/flow_syntax.rs` до 350 строк; `projects/agent-kit/rust/src/flow_override.rs` до 200 строк; `projects/agent-kit/rust/src/flow_model.rs` до 300 строк; `projects/agent-kit/rust/src/owner_words.rs` до 300 строк; `projects/agent-kit/rust/src/owner_stop.rs` до 300 строк; `projects/agent-kit/rust/src/flow_cli.rs` до 250 строк; `projects/agent-kit/rust/src/guard_run.rs` до 300 строк; `projects/agent-kit/rust/src/guard_rules.rs` до 300 строк; `projects/agent-kit/rust/src/shell_words.rs` до 250 строк; `projects/agent-kit/rust/src/guard_shell.rs` до 300 строк; `projects/agent-kit/rust/src/plan_steps.rs` до 300 строк; `projects/agent-kit/rust/src/approval.rs` до 300 строк; `projects/agent-kit/rust/src/sha256.rs` до 100 строк; `projects/agent-kit/rust/src/merge_block.rs` до 120 строк; `projects/agent-kit/rust/src/main.rs` до 100 строк; `projects/agent-kit/assets/hooks/decide.sh` до 230 строк; `projects/agent-kit/assets/hooks/conscience-guard.sh` до 200 строк; `projects/agent-kit/assets/hooks/flow-step-guard.sh` до 165 строк; `projects/agent-kit/assets/hooks/binary.sh` до 100 строк; new code files: 21; new dependencies: 2 |

## Task footprint

| What              | Where                         |
| ----------------- | ----------------------------- |
| Specs (правится)  | `docs/specs/agent-kit/proposed/decide-in-binary/spec.md`, `docs/specs/agent-kit/proposed/decide-in-binary/scenarios.md`, `docs/specs/agent-kit/decide-binary/spec.md`, `docs/specs/agent-kit/decide-binary/scenarios.md`, `docs/specs/agent-kit/decide-binary/implementation.md`, `docs/specs/agent-kit/decision-table/spec.md`, `docs/specs/agent-kit/decision-table/implementation.md`, `docs/specs/agent-kit/turn-guards/spec.md`, `docs/specs/agent-kit/turn-guards/implementation.md`, `docs/specs/agent-kit/turn-guards/flow-script/guard/spec.md`, `docs/specs/agent-kit/turn-guards/flow-script/guard/implementation.md`, `docs/specs/agent-kit/spec.md`, `docs/plans/fast-kit-engine.md` |
| Laws              | `docs/constitution/verifiability.md`, `docs/constitution/work-conduct.md`, `docs/constitution/delivery.md` |
| Rules             | `.claude/skills/agent-kit-source/`, `.claude/skills/code-design/` |
| Code (правится)   | `projects/agent-kit/rust/src/main.rs`, `projects/agent-kit/rust/src/decide_table.rs`, `projects/agent-kit/rust/src/decide_walk.rs`, `projects/agent-kit/rust/src/action_of.rs`, `projects/agent-kit/rust/src/prose.rs`, `projects/agent-kit/rust/src/js_regex.rs`, `projects/agent-kit/rust/src/decide_cli.rs`, `projects/agent-kit/rust/src/places.rs`, `projects/agent-kit/rust/src/flow_syntax.rs`, `projects/agent-kit/rust/src/flow_override.rs`, `projects/agent-kit/rust/src/flow_model.rs`, `projects/agent-kit/rust/src/owner_words.rs`, `projects/agent-kit/rust/src/owner_stop.rs`, `projects/agent-kit/rust/src/flow_cli.rs`, `projects/agent-kit/rust/src/guard_run.rs`, `projects/agent-kit/rust/src/guard_rules.rs`, `projects/agent-kit/rust/src/shell_words.rs`, `projects/agent-kit/rust/src/guard_shell.rs`, `projects/agent-kit/rust/src/plan_steps.rs`, `projects/agent-kit/rust/src/approval.rs`, `projects/agent-kit/rust/src/sha256.rs`, `projects/agent-kit/rust/src/merge_block.rs`, `projects/agent-kit/rust/Cargo.toml`, `projects/agent-kit/rust/Cargo.lock`, `projects/agent-kit/assets/hooks/decide.sh`, `projects/agent-kit/assets/hooks/binary.sh`, `projects/agent-kit/assets/hooks/conscience-guard.sh`, `projects/agent-kit/assets/hooks/flow-step-guard.sh`, `projects/agent-kit/assets/checks/decision-table.json`, `projects/agent-kit/README.md`, `tools/decision-table.json`, `.claude/hooks/decide.sh`, `.claude/hooks/binary.sh`, `.claude/hooks/conscience-guard.sh`, `.claude/hooks/flow-step-guard.sh` |
| Suites (правится) | `projects/agent-kit/tests/decide-binary.test.sh`, `projects/agent-kit/rust/src/`, `projects/agent-kit/tests/decide.test.sh`, `projects/agent-kit/tests/decision-table.test.sh`, `projects/agent-kit/tests/browser-guard-drivers.test.sh`, `projects/agent-kit/tests/dispatch.test.sh`, `projects/agent-kit/tests/hooks-silent-pass.test.sh`, `projects/agent-kit/tests/pre-push.test.sh`, `projects/agent-kit/tests/observe.test.sh`, `projects/agent-kit/tests/conscience-guard.test.sh`, `projects/agent-kit/tests/flow-step-guard.test.sh`, `projects/agent-kit/tests/flow-step-guard-limits.test.sh` |

Случаи `cargo test` лежат рядом с модулями в `*_tests.rs`. Наборы на оболочке правятся только в
списках файлов фикстур (копия `binary.sh` рядом с `decide.sh`); ожидаемые ответы не меняются. В
таблице решений правится только описание того, кто подключает `binary.sh`.

## What counts as done

- `bash projects/agent-kit/tests/decide-binary.test.sh` зелёный: SC-AK-2453…SC-AK-2502.
- Сверка на коммите начала `8bb4c210c` — 699 строк и 330 состояний без расхождений — записана в ход
  работы; постоянная сверка с живым `decide.mjs` стоит в наборе.
- Наборы из «Measure» договорённости зелёные на бинарнике без правки ожидаемых ответов.
- Хуки этого дерева находят бинарник через `rt_kit_bin`, бинарник дерева отвечает пробам `decide`,
  `stop` и `guard`, и в разложенном дереве решатель и `guard` не запускают node (SC-AK-2493).
- `node tools/check-kit-speed.mjs --row count` на этом дереве — не больше 150; числа строк bash, edit
  и stop до и после записаны в ход работы.
- Договорённость влита в спецификации домена, строки задач 3 и 10 плана эпика говорят, что `verdict` и
  числа окна уходят в RT-4008.

## Stages

### 1. Решатель в крейте и сверка

- **Steps:**
    1. Таблица читается без проб и состояний, обход решает как `decide.mjs`
       Check: `bash -c 'out=$(PATH="$HOME/.cargo/bin:$PATH" cargo test -q --manifest-path projects/agent-kit/rust/Cargo.toml -- decide_table:: decide_walk:: 2>&1) || exit 1; printf "%s\n" "$out" | grep -oE "[0-9]+ passed" | grep -oE "[0-9]+" | tail -1'` → >= 12
    2. Классы вызова, проверка прозы и выражения JS с заглядыванием
       Check: `bash -c 'out=$(PATH="$HOME/.cargo/bin:$PATH" cargo test -q --manifest-path projects/agent-kit/rust/Cargo.toml -- action_of:: prose:: js_regex:: 2>&1) || exit 1; printf "%s\n" "$out" | grep -oE "[0-9]+ passed" | grep -oE "[0-9]+" | tail -1'` → >= 18
    3. `rt-kit decide --each` и постоянная сверка с живым `decide.mjs`: строки, состояния, классы, запреты дерева
       Check: `bash -c 'VERBOSE=1 bash projects/agent-kit/tests/decide-binary.test.sh 2>&1 | grep -oE "^  ok +SC-AK-24(66|73|86) " | sort -u | wc -l | tr -d " "'` → = 3
    4. Сверка на коммите начала: решатель, классы и таблица `8bb4c210c` против бинарника, итог записан в ход работы
       Check: `bash -c 'RT_DECIDE_AT=8bb4c210c VERBOSE=1 bash projects/agent-kit/tests/decide-binary.test.sh 2>&1 | grep -cE "^  ok +SC-AK-2466 .*8bb4c210c"'` → >= 1
- **Readiness sign:** бинарник отвечает за каждую строку и состояние таблицы байт в байт так же, как
  `decide.mjs` и на коммите начала, и сейчас.
- **Verified by:** `bash -c 'export PATH="$HOME/.cargo/bin:$PATH"; cd projects/agent-kit/rust && cargo test -q'` — без провалов.

### 2. Вызов решателя одним запуском

- **Steps:**
    1. Подкоманда `decide`: ввод со входного потока, параметры с ленивым git, признак окна, форма и код по событию, проба
       Check: `bash -c 'out=$(PATH="$HOME/.cargo/bin:$PATH" cargo test -q --manifest-path projects/agent-kit/rust/Cargo.toml -- decide_cli:: places:: 2>&1) || exit 1; printf "%s\n" "$out" | grep -oE "[0-9]+ passed" | grep -oE "[0-9]+" | tail -1'` → >= 12
    2. `rt_decide` спрашивает бинарник через `rt_kit_bin` с запомненной пробой; запись, хвост отказа, ночь и окно остаются в оболочке; без бинарника — прежний путь
       Check: `bash -c 'd=projects/agent-kit/assets/hooks; grep -q "rt_kit_bin decide" $d/decide.sh && grep -q "^rt_kit_bin()" $d/binary.sh && test "$(wc -l < $d/decide.sh)" -le 230 && echo wired'` → `wired`
    3. Сценарии вызова решателя зелёные, подставные программы не видят node, `jq` и `sed`, проба спрашивается раз на бинарник
       Check: `bash -c 'n=$(grep -oE "SC-AK-2[45][0-9][0-9]" projects/agent-kit/tests/decide-binary.test.sh | sort -u | wc -l | tr -d " "); bash projects/agent-kit/tests/decide-binary.test.sh | tail -1 | grep -q ", 0 провалов$" && echo "$n"'` → >= 27
- **Readiness sign:** разрешённый вызов `rt_decide` не запускает node, `jq` и `sed`; отказы и вопросы
  прежние байт в байт.
- **Verified by:** `bash projects/agent-kit/tests/decision-table.test.sh` и `bash projects/agent-kit/tests/decide.test.sh` — последняя строка каждого без провалов; `--conform` и `--mutate` идут через хуки на бинарнике.

### 3. Описание хода работы и `stop`

- **Steps:**
    1. Язык описания, надстройка и сборка: принять, отказать или передать движку, как `buildModel`
       Check: `bash -c 'out=$(PATH="$HOME/.cargo/bin:$PATH" cargo test -q --manifest-path projects/agent-kit/rust/Cargo.toml -- flow_syntax:: flow_override:: flow_model:: 2>&1) || exit 1; printf "%s\n" "$out" | grep -oE "[0-9]+ passed" | grep -oE "[0-9]+" | tail -1'` → >= 16
    2. Слова владельца из записи разговора и его остановка
       Check: `bash -c 'out=$(PATH="$HOME/.cargo/bin:$PATH" cargo test -q --manifest-path projects/agent-kit/rust/Cargo.toml -- owner_words:: owner_stop:: 2>&1) || exit 1; printf "%s\n" "$out" | grep -oE "[0-9]+ passed" | grep -oE "[0-9]+" | tail -1'` → >= 16
    3. `rt-kit stop` с передачей движку; `conscience-guard.sh` спрашивает его через `rt_kit_bin`, `RT_FLOW_ENGINE` по-прежнему зовёт заглушку на node; через хук node не запускается
       Check: `bash -c 'grep -q "rt_kit_bin stop" projects/agent-kit/assets/hooks/conscience-guard.sh || exit 1; bash projects/agent-kit/tests/conscience-guard.test.sh | tail -1 | grep -q ", 0 провалов$" || exit 1; VERBOSE=1 bash projects/agent-kit/tests/decide-binary.test.sh 2>&1 | grep -oE "^  ok +SC-AK-2(491|494|495|497|499) " | sort -u | wc -l | tr -d " "'` → = 5
- **Readiness sign:** остановку владельца судит бинарник без node, в том числе через хук; описание,
  которое бинарник не судит, уходит движку и отвечает слово в слово.
- **Verified by:** `bash projects/agent-kit/tests/conscience-guard.test.sh` — последняя строка без провалов.

### 4. `guard` в бинарнике

- **Steps:**
    1. Шаги плана и хода, отметка одобрения и отпечаток плана
       Check: `bash -c 'out=$(PATH="$HOME/.cargo/bin:$PATH" cargo test -q --manifest-path projects/agent-kit/rust/Cargo.toml -- plan_steps:: approval:: sha256:: 2>&1) || exit 1; printf "%s\n" "$out" | grep -oE "[0-9]+ passed" | grep -oE "[0-9]+" | tail -1'` → >= 16
    2. Решения о правке и о команде оболочки, разрешение блока слияния
       Check: `bash -c 'out=$(PATH="$HOME/.cargo/bin:$PATH" cargo test -q --manifest-path projects/agent-kit/rust/Cargo.toml -- shell_words:: guard_shell:: guard_rules:: merge_block:: 2>&1) || exit 1; printf "%s\n" "$out" | grep -oE "[0-9]+ passed" | grep -oE "[0-9]+" | tail -1'` → >= 24
    3. `rt-kit guard` с передачей правки строки состояния и сломанного прогона; `flow-step-guard.sh` спрашивает его через `rt_kit_bin` и проверяет node только там, где он нужен; через хук node не запускается
       Check: `bash -c 'grep -q "rt_kit_bin guard" projects/agent-kit/assets/hooks/flow-step-guard.sh || exit 1; bash projects/agent-kit/tests/flow-step-guard.test.sh | tail -1 | grep -q ", 0 провалов$" || exit 1; VERBOSE=1 bash projects/agent-kit/tests/decide-binary.test.sh 2>&1 | grep -oE "^  ok +SC-AK-2(492|498) " | sort -u | wc -l | tr -d " "'` → = 2
- **Readiness sign:** `guard` судит без node всё, кроме передач и записи плана, в том числе через хук;
  причины отказа прежние слово в слово.
- **Verified by:** `bash projects/agent-kit/tests/flow-step-guard-limits.test.sh` — последняя строка без провалов.

### 5. Раскладка, замер дерева и тексты

- **Steps:**
    1. Раскладка кладёт в это дерево хуки и бинарник, который отвечает пробам `decide`, `stop` и `guard`; в разложенном дереве решатель и `guard` не запускают node
       Check: `bash -c 'grep -q "rt_kit_bin decide" .claude/hooks/decide.sh && test "$(.claude/rt-kit/bin/rt-kit decide --probe)" = "rt-kit decide" || exit 1; VERBOSE=1 bash projects/agent-kit/tests/decide-binary.test.sh 2>&1 | grep -cE "^  ok +SC-AK-2493 "'` → >= 1
    2. Замер дерева: счёт запусков на событиях упал, числа строк bash, edit и stop до и после записаны в ход работы
       Check: `bash -c 'test "$(.claude/rt-kit/bin/rt-kit decide --probe 2>/dev/null)" = "rt-kit decide" || exit 1; node tools/check-kit-speed.mjs --row count 2>&1 | grep -oE "^count: [0-9]+" | grep -oE "[0-9]+$"'` → <= 150
    3. Договорённость влита: решатель — поддомен `decide-binary`, `stop` и `guard` — спецификации `turn-guards` и `turn-guards/flow-script/guard`, каждая в пределе 330 строк; строки задач 3 и 10 плана эпика и карточки #4000 и #4008 переносят `verdict` и числа окна в RT-4008
       Check: `bash -c 'test -f docs/specs/agent-kit/decide-binary/spec.md && test ! -e docs/specs/agent-kit/proposed/decide-in-binary || exit 1; for f in docs/specs/agent-kit/turn-guards/spec.md docs/specs/agent-kit/turn-guards/flow-script/guard/spec.md docs/specs/agent-kit/decision-table/spec.md docs/specs/agent-kit/decide-binary/spec.md; do test "$(wc -l < $f)" -le 330 || exit 1; done; grep -E "RT-4008" docs/plans/fast-kit-engine.md | grep -c verdict'` → >= 1
- **Readiness sign:** дерево работает на новом бинарнике, счёт запусков на событиях упал, черновик
  договорённости снят.
- **Verified by:** `node tools/check-specs.mjs` — код 0; все наборы из «Measure» договорённости, прогнанные в фоне по одному, — каждый кончается строкой «0 провалов».

## What this work does not do

- Не переносит `verdict`, меры, источники и измерители: RT-4008.
- Не переносит запись отказа, ночь движка, правку строки состояния, суд записи плана и числа окна:
  RT-4008.
- Не убирает `decide.mjs` и `action-of.mjs` и не переписывает обход таблицы: RT-4010.
- Не убирает `jq` из файлов хуков вокруг вызова: задачи 4–9 эпика.
- Не трогает хуки этого дерева, которые зовут `stop` на node: задача 11 эпика.
- Не меняет поиск бинарника в `dispatch.sh`: вход проверяет свою подкоманду до подключения `binary.sh`.
- Не выпускает пакет: выпуск запускает владелец после влития, по правилу `agent-kit-source`.
