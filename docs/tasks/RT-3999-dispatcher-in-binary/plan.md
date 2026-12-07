# Plan

**Task:** RT-3999 · **Branch:** RT-3999-dispatcher-in-binary
**Draft:** `docs/specs/agent-kit/proposed/dispatcher-in-binary/spec.md`
**Behaviour:** changes
**Причина:** диспетчер на оболочке на каждом событии перечитывает заголовки всех файлов хуков через `sed` и разбирает ввод через `jq`, и только это стоит 0,6 с на событие ещё до первой проверки — источник: `docs/plans/fast-kit-engine.md`, точки A и B2, по слову владельца в RT-3988 «чтобы проверки и команды запускались максимально быстро»

## Points

- **A:** событие PreToolUse, на которое не стоит ни одна узкая ветка, — 0,60…1,12 с (замер 07.12, пять
  запусков); диспетчер на оболочке читает 113 заголовков через `sed` и ввод через `jq`.
- **This task reaches:** события агента в этом дереве проводит `rt-kit dispatch`;
  накладные расходы диспетчера на событие — не больше 0,02 с; ветка со строкой `# rt-hook-command:`
  не стартует на чужой команде.
- **Sign:** `pnpm run check:kit-speed -- --row overhead` — строка накладных расходов зелёная
  (≤ 0,02 с); `pnpm run check:kit-speed -- --count` — 0 процессов node, `jq`, `sed` самого диспетчера.
- **Milestone G of the epic:** любое событие проверяется не дольше 0,05 с без node, `jq` и `sed`
  (`docs/plans/fast-kit-engine.md`, точка G).
- **Metric:** секунды накладных расходов диспетчера на событие — вниз, база 0,6 с, цель 0,02 с.

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | `projects/agent-kit/rust/src/dispatch.rs:run` — проводит событие: ввод, карта, ветки по очереди, первый отказ кончает событие; `projects/agent-kit/rust/src/input.rs:fields` — поля ввода для окружения веток; `projects/agent-kit/rust/src/hook_map.rs:load` — карта веток с признаком каталога и заменой переименованием; `projects/agent-kit/rust/src/command_line.rs:runs` — зовёт ли команда вызова команду из `# rt-hook-command:`; `projects/agent-kit/rust/src/branch_run.rs:run` — ветка под лимитом, потоки в файлы, остановка группы процессов; `projects/agent-kit/rust/src/answers.rs:Answers` — ответы веток одним ответом, отказы слово в слово; `projects/agent-kit/rust/src/probes.rs:usable` — проверки node, `jq`, perl с запомненным итогом; `tools/check-kit-speed.mjs:main` — время событий и счёт процессов против порогов |
| Dependencies | `main.rs` зовёт `dispatch.rs`; `dispatch.rs` берёт `input`, `hook_map`, `command_line`, `branch_run`, `answers`, `probes`; ни один модуль крейта не зовёт `dispatch.rs`; крейт берёт `serde_json`; `dispatch.sh` подключает только `utf8.sh` и `binary.sh` и передаёт событие бинарнику; `tests/lib.sh` собирает бинарник `cargo`; `tools/check-kit-speed.mjs` берёт только встроенные модули node |
| Coupling | `projects/agent-kit/assets/hooks/dispatch.sh` исходящие 6 → 2; `projects/agent-kit/assets/hooks/time-limit.sh` исходящие 0 → 0; `projects/agent-kit/assets/hooks/answers.sh` исходящие 0 → 0; `projects/agent-kit/assets/hooks/binary.sh` исходящие 0 → 0; `projects/agent-kit/src/lib/binary.ts` исходящие 0 → 0; `projects/agent-kit/src/lib/binary.spec.ts` исходящие 1 → 1; `projects/agent-kit/src/lib/retired.ts` исходящие 1 → 1; `projects/agent-kit/src/lib/sync.ts` исходящие 17 → 17; `projects/agent-kit/tests/lib.sh` исходящие 1 → 1; `projects/agent-kit/tests/dispatch-binary.test.sh` исходящие 0 → 1; `tools/check-kit-speed.mjs` исходящие 0 → 0; модули крейта `projects/agent-kit/rust/src/` проверка связности не читает: связи крейта названы строкой зависимостей |
| Patterns | Strategy — `projects/agent-kit/rust/src/answers.rs:Answers`: исход ветки (отказ, подсказка, лимит, падение) по событию решает таблица строк, а не цепочка условий в цикле; отвергнуто: ветвление в цикле, как в `dispatch.sh` |
| Terms | карта веток, признак каталога, строка команды ветки, хранилище проверок — в договорённости `docs/specs/agent-kit/proposed/dispatcher-in-binary/spec.md` |
| Input | из агента: ввод события JSON — разобран, пустой или из одних переводов строки — выход 0, больше 30 000 кодовых точек — без `RT_HOOK_INPUT` и `RT_HOOK_CMD`; из каталога хуков: файлы `*.sh` со строкой `# rt-hook:`, битый шаблон вызова — ветка не зовётся, файл не `*.sh` — не в карте; из хранилища: карта своей версии — берётся, битая или чужая — пересобирается, каталог без записи — карта в памяти. Сценарии договорённости SC-AK-2415…SC-AK-2452; `projects/agent-kit/tests/dispatch-binary.test.sh` |
| Bounds | ни один ответ, отказ, лимит, строка журнала и код выхода не меняются, кроме пункта о `answers.sh`, снятого владельцем 07.12, и пунктов о функциях `time-limit.sh` одного диспетчера и о зависшем `jq`, которые снимает исполнитель: бинарник не зовёт ни этих функций, ни `jq`; настройки агента не меняются; бинарник не читает `.git` руками и зовёт git не больше раза на событие; пакет не держит второго диспетчера на оболочке |
| Priority | надёжность над скоростью в устройстве: ответы слово в слово важнее последних миллисекунд; порог 0,02 с из карточки при этом не уступается — задача не сдаётся с красной строкой накладных расходов |
| Budget | `projects/agent-kit/rust/src/dispatch.rs` до 300 строк; `projects/agent-kit/rust/src/input.rs` до 120 строк; `projects/agent-kit/rust/src/hook_map.rs` до 250 строк; `projects/agent-kit/rust/src/command_line.rs` до 120 строк; `projects/agent-kit/rust/src/branch_run.rs` до 250 строк; `projects/agent-kit/rust/src/answers.rs` до 250 строк; `projects/agent-kit/rust/src/probes.rs` до 250 строк; `projects/agent-kit/rust/src/main.rs` до 60 строк; `projects/agent-kit/assets/hooks/dispatch.sh` сокращается до 80 строк; `projects/agent-kit/assets/hooks/time-limit.sh` сокращается до 150 строк; `projects/agent-kit/src/lib/binary.ts` до 130 строк; `projects/agent-kit/tests/lib.sh` плюс 20; `tools/check-kit-speed.mjs` до 250 строк; new code files: 8; new dependencies: 1 |

## Task footprint

| What              | Where                         |
| ----------------- | ----------------------------- |
| Specs (правится)  | `docs/specs/agent-kit/rust-binary/spec.md`, `docs/specs/agent-kit/proposed/dispatcher-in-binary/spec.md`, `docs/specs/agent-kit/proposed/dispatcher-in-binary/scenarios.md`, `docs/specs/agent-kit/dispatch/spec.md`, `docs/specs/agent-kit/dispatch/scenarios.md`, `docs/specs/agent-kit/dispatch/implementation.md`, `docs/specs/agent-kit/dispatch-binary/spec.md`, `docs/specs/agent-kit/dispatch-binary/scenarios.md`, `docs/specs/agent-kit/dispatch-binary/implementation.md`, `docs/specs/agent-kit/spec.md` |
| Laws              | `docs/constitution/verifiability.md`, `docs/constitution/delivery.md` |
| Rules             | `.claude/skills/agent-kit-source/` |
| Code (правится)   | `projects/agent-kit/rust/src/main.rs`, `projects/agent-kit/rust/src/dispatch.rs`, `projects/agent-kit/rust/src/input.rs`, `projects/agent-kit/rust/src/hook_map.rs`, `projects/agent-kit/rust/src/command_line.rs`, `projects/agent-kit/rust/src/branch_run.rs`, `projects/agent-kit/rust/src/answers.rs`, `projects/agent-kit/rust/src/probes.rs`, `projects/agent-kit/rust/Cargo.toml`, `projects/agent-kit/rust/Cargo.lock`, `projects/agent-kit/assets/hooks/dispatch.sh`, `projects/agent-kit/assets/hooks/time-limit.sh`, `projects/agent-kit/assets/hooks/answers.sh`, `projects/agent-kit/assets/checks/decision-table.json`, `projects/agent-kit/src/lib/binary.ts`, `projects/agent-kit/src/lib/binary.spec.ts`, `projects/agent-kit/src/lib/retired.ts`, `projects/agent-kit/tests/lib.sh`, `projects/agent-kit/tests/dispatch-binary.test.sh`, `projects/agent-kit/README.md`, `tools/check-kit-speed.mjs`, `tools/kit-speed-threshold.json`, `tools/decision-table.json`, `package.json`, `.github/workflows/ci.yml`, `.claude/rt-kit/project.sh`, `.claude/hooks/dispatch.sh`, `.claude/hooks/answers.sh`, `.claude/hooks/time-limit.sh`, `.gitignore` |
| Suites (правится) | `projects/agent-kit/tests/dispatch.test.sh`, `projects/agent-kit/tests/hooks-silent-pass.test.sh`, `projects/agent-kit/tests/hooks-time-limit.test.sh`, `projects/agent-kit/tests/hooks-broken-command.test.sh`, `projects/agent-kit/tests/hooks-branch-limit.test.sh`, `projects/agent-kit/tests/hooks-kind.test.sh`, `projects/agent-kit/tests/binary.test.sh`, `projects/agent-kit/tests/turn-exit-guard.test.sh`, `projects/agent-kit/tests/turn-exit-guard-foreign.test.sh`, `projects/agent-kit/tests/turn-exit-guard-night.test.sh`, `projects/agent-kit/tests/turn-exit-guard-stop.test.sh`, `projects/agent-kit/tests/turn-exit-guard-wait.test.sh`, `projects/agent-kit/tests/browser-guard-drivers.test.sh`, `projects/agent-kit/tests/night-permission-guard.test.sh`, `projects/agent-kit/tests/night-ask-guard.test.sh`, `projects/agent-kit/tests/start-output.test.sh`, `projects/agent-kit/tests/record-count.test.sh`, `projects/agent-kit/tests/turn-capped-notice.test.sh`, `projects/agent-kit/tests/plan-proof.test.sh` |

Наборы правятся только в списках файлов фикстур и в снятых владельцем пунктах; ожидаемые ответы
остальных случаев не меняются.

## What counts as done

- `.claude/hooks/dispatch.sh` этого дерева передаёт событие `rt-kit dispatch`, файла `answers.sh` в
  пакете нет.
- `bash projects/agent-kit/tests/dispatch-binary.test.sh` зелёный: SC-AK-2415…SC-AK-2452.
- Девятнадцать наборов из «Measure» договорённости зелёные на бинарнике.
- `pnpm run check:kit-speed -- --row overhead` — строка накладных расходов не больше 0,02 с.
- `pnpm run check:kit-speed -- --count` — 0 и стоит в наборе перед отправкой.

## Stages

### 1. Вход и подкоманда

- **Steps:**
    1. Бинарник отвечает на `rt-kit dispatch --probe` и ловит свою панику
       Check: `bash -c 'PATH="$HOME/.cargo/bin:$PATH" cargo run -q --manifest-path projects/agent-kit/rust/Cargo.toml -- dispatch --probe'` → `rt-kit dispatch`
    2. `dispatch.sh` — тонкий вход: проба бинарника, затем передача события; без бинарника прежний отказ
       Check: `bash -c 'f=projects/agent-kit/assets/hooks/dispatch.sh; test "$(wc -l < $f)" -le 80 && grep -cE "exec .* dispatch" $f'` → >= 1
    3. `tests/lib.sh` собирает бинарник `cargo` один раз на прогон и называет его `RT_KIT_BIN`
       Check: `bash -c '. projects/agent-kit/tests/lib.sh >/dev/null 2>&1; "$RT_KIT_BIN" dispatch --probe'` → `rt-kit dispatch`
- **Readiness sign:** вход передаёт событие бинарнику, отказ без бинарника прежний; наборы с этого этапа идут на настоящем бинарнике.
- **Verified by:** `bash projects/agent-kit/tests/binary.test.sh` — последняя строка без провалов.

### 2. Ввод, окружение и потоки веток

- **Steps:**
    1. Поля ввода, `LC_ALL`, `PATH` с node из nvm и `RT_LIMIT_GRACE` доходят до ветки
       Check: `bash -c 'out=$(PATH="$HOME/.cargo/bin:$PATH" cargo test -q --manifest-path projects/agent-kit/rust/Cargo.toml input:: 2>&1) || exit 1; printf "%s\n" "$out" | grep -oE "[0-9]+ passed" | grep -oE "[0-9]+" | tail -1'` → >= 4
    2. Потоки веток — файлы во временном каталоге с проверкой места; без `TMPDIR` отказ прежний
       Check: `bash -c 'out=$(PATH="$HOME/.cargo/bin:$PATH" cargo test -q --manifest-path projects/agent-kit/rust/Cargo.toml branch_run:: 2>&1) || exit 1; printf "%s\n" "$out" | grep -oE "[0-9]+ passed" | grep -oE "[0-9]+" | tail -1'` → >= 3
- **Readiness sign:** ветка получает то же окружение и тот же ввод, что от диспетчера на оболочке.
- **Verified by:** `cargo test` крейта — без провалов.

### 3. Карта веток и строка команды

- **Steps:**
    1. Карта в `.claude/rt-kit/cache/` с признаком каталога и заменой переименованием; раскладка пишет строку `.gitignore`
       Check: `bash -c 'out=$(PATH="$HOME/.cargo/bin:$PATH" cargo test -q --manifest-path projects/agent-kit/rust/Cargo.toml hook_map:: 2>&1) || exit 1; grep -q "^\.claude/rt-kit/cache/" .gitignore || exit 1; printf "%s\n" "$out" | grep -oE "[0-9]+ passed" | grep -oE "[0-9]+" | tail -1'` → >= 6
    2. `# rt-hook-command:` отсекает ветку на чужой команде PreToolUse и PermissionRequest на Bash
       Check: `bash -c 'out=$(PATH="$HOME/.cargo/bin:$PATH" cargo test -q --manifest-path projects/agent-kit/rust/Cargo.toml command_line:: 2>&1) || exit 1; printf "%s\n" "$out" | grep -oE "[0-9]+ passed" | grep -oE "[0-9]+" | tail -1'` → >= 5
- **Readiness sign:** ветка, добавленная после сборки карты, зовётся на следующем событии; ветка с
  `git push` не стартует на `ls`.
- **Verified by:** `cargo test` крейта — без провалов.

### 4. Ветки, ответы и проверки команд

- **Steps:**
    1. Лимиты, ответы и отказы бинарника слово в слово, проверки node, `jq` и perl запоминаются по ключу договорённости
       Check: `bash -c 'n=$(grep -oE "SC-AK-24(1[5-9]|[2-4][0-9]|5[0-2])" projects/agent-kit/tests/dispatch-binary.test.sh | sort -u | wc -l | tr -d " "); bash projects/agent-kit/tests/dispatch-binary.test.sh | tail -1 | grep -q ", 0 провалов$" && echo "$n"'` → `38`
    2. `answers.sh` и функции `time-limit.sh` одного диспетчера уходят из пакета, раскладка называет `answers.sh` снятым
       Check: `bash -c 'test ! -e projects/agent-kit/assets/hooks/answers.sh && grep -q "answers\.sh" projects/agent-kit/src/lib/retired.ts && echo gone'` → `gone`
    3. Раскладка кладёт тонкий вход в это дерево, `.claude/hooks/answers.sh` уходит из дерева
       Check: `bash -c 'test ! -e .claude/hooks/answers.sh && test "$(wc -l < .claude/hooks/dispatch.sh)" -le 81 && grep -cE "exec .* dispatch" .claude/hooks/dispatch.sh'` → >= 1
- **Readiness sign:** набор договорённости зелёный, в пакете нет второго диспетчера.
- **Verified by:** `bash projects/agent-kit/tests/dispatch-binary.test.sh` — без провалов.

### 5. Наборы на настоящем бинарнике

- **Steps:**
    1. CI заявок ставит Rust, и наборы диспетчера зелёные на бинарнике
       Check: `bash -c 'grep -q rust-toolchain .github/workflows/ci.yml && bash projects/agent-kit/tests/dispatch.test.sh | tail -1'` → /: \d+ ok, 0 провалов$/
- **Readiness sign:** наборы диспетчера идут на бинарнике без правки ожидаемых ответов.
- **Verified by:** все девятнадцать наборов из следа, прогнанные в фоне по одному, — каждый кончается строкой «0 провалов»; затем `RT_SUITES_BASE=origin/RT-3988-fast-kit-engine pnpm exec nx affected -t test-hooks` — зелёный.

### 6. Замер скорости

- **Steps:**
    1. `pnpm run check:kit-speed` с файлом порогов таблицы эпика, `--row` и `--count`; строка накладных расходов печатает и судит тем же порогом полное время события без единой ветки
       Check: `bash -c 'pnpm run -s check:kit-speed -- --count | tail -1'` → /^count: 0 /
    2. `--count` стоит в наборе перед отправкой, строка накладных расходов не больше 0,02 с
       Check: `bash -c 'pnpm run -s check:kit-speed -- --row overhead >/dev/null && grep -q "check:kit-speed -- --count" .claude/rt-kit/project.sh && echo green'` → `green`
- **Readiness sign:** признак задачи зелёный на этой машине.
- **Verified by:** `pnpm run check:kit-speed -- --row overhead` — строка не выше порога.

### 7. Тексты

- **Steps:**
    1. Договорённость влита поддоменом `dispatch-binary`, снятые пункты — в спецификацию диспетчера, README пакета говорит о `rt-kit dispatch`
       Check: `bash -c 'test -f docs/specs/agent-kit/dispatch-binary/spec.md && grep -c "rt-kit dispatch" projects/agent-kit/README.md'` → >= 1
- **Readiness sign:** тексты описывают новый диспетчер, черновик договорённости снят.
- **Verified by:** `node tools/check-specs.mjs` — код 0.

## What this work does not do

- Не переносит в бинарник ни одной ветки: это задачи RT-4000 … RT-4008.
- Не меряет время наборов тестов хуков: строки 120 с и 40 с печатаются «не измерено» до задачи 13.
- Не ловит бинарник, убитый извне: после передачи события его код выхода видеть некому.
- Не выпускает пакет. Выпуск — отдельное решение и отдельный запуск владельца (правило
  `agent-kit-source`); выпуск задачи 1 ещё не запускался. До выпуска с платформенными пакетами
  тонкий `dispatch.sh` у потребителя отказал бы каждому событию, поэтому выпуск этой задачи идёт не
  раньше выпуска задачи 1; это вписано в «Оставшийся шаг» PR.
