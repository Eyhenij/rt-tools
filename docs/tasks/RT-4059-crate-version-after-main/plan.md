# План

**Task:** RT-4059 · **Branch:** RT-4059-crate-version-after-main
**Behaviour:** unchanged — ремонт слияния главной ветки, слово владельца «Задача-ремонт»: правятся номер версии крейта, разложенные копии, которые `agent-kit:sync` кладёт из пакета 0.48.0 вместе с их текстом, номера сценариев эпика, таблица входов набора перед отправкой, строка назначения копии по слову владельца «Доделать RT-3988»; поведение бинарника выравнивается с node по правилу RT-3961 главной ветки
**Причина:** слияния главной ветки положили её выпуски 0.47.0 и 0.48.0, номера сценариев, таблицу входов, таблицу назначений и правило RT-3961 поверх работы эпика, которой главная ветка не знала: версия крейта отстала от пакета, номера SC-AK-2410…SC-AK-2436, SC-AK-2460 и SC-AK-2461 заняты дважды, таблица входов не знает файлов крейта, строка копии rt-tools назначает её другому эпику, а проверка команд в бинарнике не знает возврата plan.md из коммита головы — `bd2d0d8ef`, `92f32d53c`, слово владельца «Задача-ремонт»

## Точки

- **A:** после слияния `4d218db94` пакет — 0.47.0, крейт и lock-файл — 0.46.0;
  `node tools/agent-kit-platforms.mjs --check-versions` отказывает, `pnpm run agent-kit:check` пишет
  «бинарник отвечает «rt-kit 0.46.0», а пакет — v0.47.0». То же слияние принесло из главной ветки
  сценарии SC-AK-2410…SC-AK-2436, а эпик выдал эти номера своим сценариям бинарника и диспетчера:
  `node tools/check-specs.mjs` пишет 27 строк «is already taken» и отказывает. Таблица входов набора
  перед отправкой не знает файлов крейта: `node tools/push-inputs.mjs verify` отказывает. Главная
  ветка научила проверку команд на node пропускать `git restore --source=HEAD --staged --worktree`
  своего plan.md (RT-3961), а Rust-порт той же проверки (RT-4000) этого не знает:
  `projects/agent-kit/tests/flow-step-guard.test.sh` — 143 ok, 1 провал, SC-AK-2417. Второе слияние
  главной ветки 09.12 (`b6784bd14`, `62684b9b0`) принесло выпуск 0.48.0: `--check-versions` пишет
  «package 0.48.0, crate 0.47.0, lock 0.47.0»; `check-specs` — 2 строки «is already taken»
  (SC-AK-2460, SC-AK-2461 — главная ветка в `roles` и `plan-read`, эпик в `decide-binary`); таблица
  входов снова отказывает; строка копии rt-tools в `.claude/rt-kit/assignments.md` назначает её на
  RT-4044, строки RT-3988 нет.
- **Эта задача доводит до:** версии пакета, крейта и lock-файла равны, бинарник и хуки разложены из
  пакета 0.48.0, номера сценариев эпика идут после номеров главной ветки, таблица входов записана
  заново, строка копии rt-tools назначает её на RT-3988, бинарник пропускает возврат своего plan.md из коммита головы, как node; PR задачи слит в ветку эпика `RT-3988-fast-kit-engine`. PR ветки эпика в главную
  ветку — следующий ход сессии после слияния этой задачи, по состоянию `задачи-эпика-кончились`: он
  открывается, когда папка задачи разобрана, и шагом этой задачи не меряется.
- **Признак:** `node tools/agent-kit-platforms.mjs --check-versions` — «versions: package 0.48.0, crate
  0.48.0»; `pnpm run -s agent-kit:check` — «разложенное сходится с пакетом v0.48.0»;
  `node tools/check-specs.mjs` и `node tools/push-inputs.mjs verify` — код 0;
  `bash projects/agent-kit/tests/flow-step-guard.test.sh` — «, 0 провалов»; слияние PR задачи —
  `gh pr view <N> --json baseRefName,mergedAt` → база `RT-3988-fast-kit-engine`, `mergedAt` не пуст.
- **Веха G эпика:** RT-3988 закрывается точками B1, B2 и B3; веха G ушла в RT-4054. Признак B1 —
  бинарник из npm платформенными пакетами — даёт выпуск пакета после того, как PR эпика ляжет в главную
  ветку: `npm view @rt-tools/agent-kit-darwin-arm64@0.49.0 version` → «0.49.0»: 0.48.0 главная ветка уже
  выпустила без бинарника эпика; выпусти главная ветка 0.49.0 раньше — признак берёт следующую
  свободную версию. Выпуск — ход после
  слияния эпика, шагом этой задачи он не меряется: до слияния эпика выпускать нечего.
- **Мера:** нет: версия крейта отстала от пакета после слияния.

## След задачи

| Что | Где |
| --- | --- |
| Code (правится) | `projects/agent-kit/rust/Cargo.toml`, `projects/agent-kit/rust/Cargo.lock`, `.claude/hooks/binary.sh`, `.claude/hooks/conscience-guard.sh`, `.claude/hooks/decide.sh`, `.claude/hooks/dispatch.sh`, `.claude/hooks/facts.sh`, `.claude/hooks/flow-step-guard.sh`, `.claude/hooks/time-limit.sh`, `tools/decision-table.json`, `.claude/rt-kit/push-inputs.json`, `projects/agent-kit/rust/src/guard_shell.rs`, `projects/agent-kit/rust/src/guard_rules.rs`, `.claude/rt-kit/assignments.md` |
| Tests (правится) | `projects/agent-kit/rust/src/guard_shell_tests.rs`, `projects/agent-kit/tests/decide-binary.test.sh`, `projects/agent-kit/tests/binary.test.sh`, `projects/agent-kit/tests/dispatch-binary.test.sh`, `projects/agent-kit/src/lib/binary.spec.ts`, `projects/agent-kit/src/lib/commands.spec.ts`, `projects/agent-kit/src/lib/hooks-map-timeout.spec.ts`, `projects/agent-kit/src/lib/sync.spec.ts` |
| Specs (правится) | `docs/specs/agent-kit/rust-binary/scenarios.md`, `docs/specs/agent-kit/rust-binary/implementation.md`, `docs/specs/agent-kit/dispatch-binary/scenarios.md`, `docs/specs/agent-kit/dispatch-binary/implementation.md`, `docs/specs/agent-kit/dispatch-binary/spec.md`, `docs/specs/agent-kit/dispatch/spec.md`, `docs/specs/agent-kit/dispatch/implementation.md`, `docs/specs/agent-kit/turn-guards/plan-read/implementation.md`, `docs/specs/agent-kit/decide-binary/scenarios.md`, `docs/specs/agent-kit/decide-binary/implementation.md` |

## Решение

Решения нет: задача не добавляет ни файла, ни символа — меняется номер версии крейта, разложенные
копии кладёт `agent-kit:sync`, номера сценариев эпика SC-AK-2410…SC-AK-2436 сдвигаются на
SC-AK-2506…SC-AK-2532 в его собственных спеках и наборах, таблицу входов пишет `push-inputs.mjs record`.
Строка диапазона «SC-AK-2415 to SC-AK-2452» в `docs/specs/agent-kit/dispatch-binary/spec.md`
переписывается руками: номера эпика становятся двумя кусками, 2437…2452 и 2506…2532. Записи архива
RT-3998 и RT-3999 не правятся: архив — история, `check-specs` его не читает. После второго слияния
номера эпика SC-AK-2460 и SC-AK-2461 в `decide-binary` становятся SC-AK-2533 и SC-AK-2534: номера
главной ветки уже выпущены. Строка копии rt-tools в таблице назначений возвращается к RT-3988 по слову
владельца «Доделать RT-3988»: в таблице одна строка на копию, `tools/tree-assignment.mjs` берёт
первую, поэтому строка rt-tools переписывается, а её текст называет эпик RT-4044 — он ждёт после
RT-3988, как строка rt-tools-2 называет ждущий RT-3980.
Корень — две ветки ведут одни счётчики — снимает слияние эпика в главную ветку: main сливается в эпик
последним разом прямо перед PR эпика, и после него признаки этой задачи прогоняются заново. Шагом
этой задачи слияние эпика не меряется: PR эпика открывается после того, как эта задача влита и её
папка разобрана, а влить его в главную ветку — кнопка владельца. Правило RT-3961
переносится в `projects/agent-kit/rust/src/guard_shell.rs:judge_shell` строкой условия рядом с
разбором `git -C`, как в `flow-guard.mjs:judgeShell`; путь своего plan.md приходит полем `plan_path`
контекста `ShellCtx`, который строит `guard_rules.rs:judge_call`; поле — новый член существующей
структуры, новой функции кода, файла и набора нет. В действующий файл `guard_shell_tests.rs`
добавляется тест `own_plan_returned_from_head` с теми же случаями, что SC-AK-2417 в наборе
`flow-step-guard.test.sh`. Привязка правила в `plan-read/implementation.md` называет место в бинарнике
рядом с местом на node.

## Этапы

### 1. Версия крейта и раскладка

- **Steps:**
    1. Версия крейта и lock-файла равна версии пакета
       Check: `bash -c 'node tools/agent-kit-platforms.mjs --check-versions 2>&1 | grep -c "^versions: package 0.48.0, crate 0.48.0$"'` → = 1
    2. Бинарник и хуки разложены из пакета 0.48.0
       Check: `bash -c 'pnpm run -s agent-kit:check 2>&1 | grep -c "разложенное сходится с пакетом v0.48.0"'` → = 1
- **Readiness sign:** обе проверки отвечают, как названо.
- **Verified by:** `pnpm run -s agent-kit:check` — код 0.

### 2. Номера сценариев и таблица входов после слияния

- **Steps:**
    1. Номера сценариев эпика идут после номеров главной ветки
       Check: `bash -c 'node tools/check-specs.mjs >/dev/null 2>&1 && echo specs-clean'` → `specs-clean`
    2. Наборы эпика зелёные под новыми номерами
       Check: `bash -c 'set -o pipefail; bash projects/agent-kit/tests/binary.test.sh | tail -1 | grep -q ", 0 провалов$" && bash projects/agent-kit/tests/dispatch-binary.test.sh | tail -1 | grep -q ", 0 провалов$" && pnpm exec nx test @rt-tools/agent-kit >/dev/null 2>&1 && { cat projects/agent-kit/tests/binary.test.sh projects/agent-kit/tests/dispatch-binary.test.sh projects/agent-kit/src/lib/binary.spec.ts projects/agent-kit/src/lib/commands.spec.ts projects/agent-kit/src/lib/hooks-map-timeout.spec.ts projects/agent-kit/src/lib/sync.spec.ts docs/specs/agent-kit/rust-binary/*.md docs/specs/agent-kit/dispatch-binary/*.md docs/specs/agent-kit/dispatch/*.md | grep -cE "SC-AK-24(1[0-9]|2[0-9]|3[0-6])\b" || true; }'` → = 0
    3. Таблица входов набора записана заново
       Check: `bash -c 'node tools/push-inputs.mjs verify >/dev/null 2>&1 && echo inputs-recorded'` → `inputs-recorded`
    4. Номера SC-AK-2460 и SC-AK-2461 эпика идут после номеров главной ветки
       Check: `bash -c 'cat docs/specs/agent-kit/decide-binary/*.md projects/agent-kit/tests/decide-binary.test.sh | grep -cE "SC-AK-246[01]\b" || true'` → = 0
- **Readiness sign:** все четыре проверки отвечают, как названо.
- **Verified by:** `node tools/check-specs.mjs` и `node tools/push-inputs.mjs verify` — код 0;
  `bash projects/agent-kit/tests/decide-binary.test.sh` — «, 0 провалов».

### 3. Правило RT-3961 в бинарнике

- **Steps:**
    1. Бинарник пропускает возврат своего plan.md из коммита головы и отказывает остальным формам
       Check: `bash -c 'cargo test -q --offline --manifest-path projects/agent-kit/rust/Cargo.toml own_plan_returned_from_head 2>&1 | grep -c "^test result: ok. 1 passed"'` → = 1
    2. Набор стража хода работы зелёный на разложенном бинарнике
       Check: `bash -c 'set -o pipefail; bash projects/agent-kit/tests/flow-step-guard.test.sh 2>&1 | tail -1 | grep -c ", 0 провалов$"'` → = 1
- **Readiness sign:** обе проверки отвечают, как названо.
- **Verified by:** `bash projects/agent-kit/tests/flow-step-guard.test.sh` — «, 0 провалов».

### 4. Назначение копии

- **Steps:**
    1. Строка копии rt-tools назначает её на RT-3988
       Check: `bash -c 'grep -cE "^\| rt-tools +\| RT-3988 \|" .claude/rt-kit/assignments.md || true; grep -c "RT-4044" .claude/rt-kit/assignments.md'` → `1` и `1`
- **Readiness sign:** проверка отвечает, как названо.
- **Verified by:** `node tools/tree-assignment.mjs` — ««rt-tools» — epic RT-3988».
