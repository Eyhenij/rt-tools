# План

**Task:** RT-4059 · **Branch:** RT-4059-crate-version-after-main
**Behaviour:** unchanged — ремонт слияния главной ветки, слово владельца «Задача-ремонт»: правятся номер версии крейта, разложенные копии, которые `agent-kit:sync` кладёт из пакета 0.47.0 вместе с их текстом, номера сценариев эпика, таблица входов набора перед отправкой и перенос в бинарник правила главной ветки, которое уже действует на node
**Причина:** слияние главной ветки положило её выпуск 0.47.0, номера сценариев, таблицу входов и правило RT-3961 поверх работы эпика, которой главная ветка не знала: версия крейта отстала от пакета, номера SC-AK-2410…SC-AK-2436 заняты дважды, таблица входов не знает файлов крейта, а проверка команд в бинарнике не знает возврата plan.md из коммита головы — `bd2d0d8ef`, слово владельца «Задача-ремонт»

## Точки

- **A:** после слияния `4d218db94` пакет — 0.47.0, крейт и lock-файл — 0.46.0;
  `node tools/agent-kit-platforms.mjs --check-versions` отказывает, `pnpm run agent-kit:check` пишет
  «бинарник отвечает «rt-kit 0.46.0», а пакет — v0.47.0». То же слияние принесло из главной ветки
  сценарии SC-AK-2410…SC-AK-2436, а эпик выдал эти номера своим сценариям бинарника и диспетчера:
  `node tools/check-specs.mjs` пишет 27 строк «is already taken» и отказывает. Таблица входов набора
  перед отправкой не знает файлов крейта: `node tools/push-inputs.mjs verify` отказывает. Главная
  ветка научила проверку команд на node пропускать `git restore --source=HEAD --staged --worktree`
  своего plan.md (RT-3961), а Rust-порт той же проверки (RT-4000) этого не знает:
  `projects/agent-kit/tests/flow-step-guard.test.sh` — 143 ok, 1 провал, SC-AK-2417.
- **Эта задача доводит до:** версии пакета, крейта и lock-файла равны, бинарник и хуки разложены из
  пакета 0.47.0, номера сценариев эпика идут после номеров главной ветки, таблица входов записана
  заново, бинарник пропускает возврат своего plan.md из коммита головы, как node; PR задачи слит в ветку эпика `RT-3988-fast-kit-engine`. PR ветки эпика в главную
  ветку — следующий ход сессии после слияния этой задачи, по состоянию `задачи-эпика-кончились`: он
  открывается, когда папка задачи разобрана, и шагом этой задачи не меряется.
- **Признак:** `node tools/agent-kit-platforms.mjs --check-versions` — «versions: package 0.47.0, crate
  0.47.0»; `pnpm run -s agent-kit:check` — «разложенное сходится с пакетом v0.47.0»;
  `node tools/check-specs.mjs` и `node tools/push-inputs.mjs verify` — код 0;
  `bash projects/agent-kit/tests/flow-step-guard.test.sh` — «, 0 провалов».
- **Веха G эпика:** RT-3988 закрывается точками B1, B2 и B3; веха G ушла в RT-4054. Признак B1 —
  бинарник из npm платформенными пакетами — даёт выпуск пакета после того, как PR эпика ляжет в главную
  ветку: `npm view @rt-tools/agent-kit-darwin-arm64@0.48.0 version` → «0.48.0». Выпуск — ход после
  слияния эпика, шагом этой задачи он не меряется: до слияния эпика выпускать нечего.
- **Мера:** нет: версия крейта отстала от пакета после слияния.

## След задачи

| Что | Где |
| --- | --- |
| Code (правится) | `projects/agent-kit/rust/Cargo.toml`, `projects/agent-kit/rust/Cargo.lock`, `.claude/hooks/binary.sh`, `.claude/hooks/conscience-guard.sh`, `.claude/hooks/decide.sh`, `.claude/hooks/dispatch.sh`, `.claude/hooks/facts.sh`, `.claude/hooks/flow-step-guard.sh`, `.claude/hooks/time-limit.sh`, `tools/decision-table.json`, `.claude/rt-kit/push-inputs.json`, `projects/agent-kit/rust/src/guard_shell.rs`, `projects/agent-kit/rust/src/guard_rules.rs` |
| Tests (правится) | `projects/agent-kit/rust/src/guard_shell_tests.rs`, `projects/agent-kit/tests/binary.test.sh`, `projects/agent-kit/tests/dispatch-binary.test.sh`, `projects/agent-kit/src/lib/binary.spec.ts`, `projects/agent-kit/src/lib/commands.spec.ts`, `projects/agent-kit/src/lib/hooks-map-timeout.spec.ts`, `projects/agent-kit/src/lib/sync.spec.ts` |
| Specs (правится) | `docs/specs/agent-kit/rust-binary/scenarios.md`, `docs/specs/agent-kit/rust-binary/implementation.md`, `docs/specs/agent-kit/dispatch-binary/scenarios.md`, `docs/specs/agent-kit/dispatch-binary/implementation.md`, `docs/specs/agent-kit/dispatch-binary/spec.md`, `docs/specs/agent-kit/dispatch/spec.md`, `docs/specs/agent-kit/dispatch/implementation.md`, `docs/specs/agent-kit/turn-guards/plan-read/implementation.md` |

## Решение

Решения нет: задача не добавляет ни файла, ни символа — меняется номер версии крейта, разложенные
копии кладёт `agent-kit:sync`, номера сценариев эпика SC-AK-2410…SC-AK-2436 сдвигаются на
SC-AK-2506…SC-AK-2532 в его собственных спеках и наборах, таблицу входов пишет `push-inputs.mjs record`.
Строка диапазона «SC-AK-2415 to SC-AK-2452» в `docs/specs/agent-kit/dispatch-binary/spec.md`
переписывается руками: номера эпика становятся двумя кусками, 2437…2452 и 2506…2532. Записи архива
RT-3998 и RT-3999 не правятся: архив — история, `check-specs` его не читает. Правило RT-3961
переносится в `projects/agent-kit/rust/src/guard_shell.rs:judge_shell` строкой условия рядом с
разбором `git -C`, как в `flow-guard.mjs:judgeShell`; путь своего plan.md приходит полем `plan_path`
контекста `ShellCtx`, который строит `guard_rules.rs:judge_call`. Новой функции, файла и набора нет:
проверка крейта дописывается в действующий тест `guard_shell_tests.rs`, привязка правила в
`plan-read/implementation.md` называет место в бинарнике рядом с местом на node.

## Этапы

### 1. Версия крейта и раскладка

- **Steps:**
    1. Версия крейта и lock-файла равна версии пакета
       Check: `bash -c 'node tools/agent-kit-platforms.mjs --check-versions 2>&1 | grep -c "^versions: package 0.47.0, crate 0.47.0$"'` → = 1
    2. Бинарник и хуки разложены из пакета 0.47.0
       Check: `bash -c 'pnpm run -s agent-kit:check 2>&1 | grep -c "разложенное сходится с пакетом v0.47.0"'` → = 1
- **Readiness sign:** обе проверки отвечают, как названо.
- **Verified by:** `pnpm run -s agent-kit:check` — код 0.

### 2. Номера сценариев и таблица входов после слияния

- **Steps:**
    1. Номера сценариев эпика идут после номеров главной ветки
       Check: `bash -c 'node tools/check-specs.mjs >/dev/null 2>&1 && echo specs-clean'` → `specs-clean`
    2. Наборы эпика зелёные под новыми номерами
       Check: `bash -c 'set -o pipefail; bash projects/agent-kit/tests/binary.test.sh | tail -1 | grep -q ", 0 провалов$" && bash projects/agent-kit/tests/dispatch-binary.test.sh | tail -1 | grep -q ", 0 провалов$" && pnpm exec nx test @rt-tools/agent-kit --skip-nx-cache >/dev/null 2>&1 && { cat projects/agent-kit/tests/binary.test.sh projects/agent-kit/tests/dispatch-binary.test.sh projects/agent-kit/src/lib/binary.spec.ts projects/agent-kit/src/lib/commands.spec.ts projects/agent-kit/src/lib/hooks-map-timeout.spec.ts projects/agent-kit/src/lib/sync.spec.ts docs/specs/agent-kit/rust-binary/*.md docs/specs/agent-kit/dispatch-binary/*.md docs/specs/agent-kit/dispatch/*.md | grep -cE "SC-AK-24(1[0-9]|2[0-9]|3[0-6])\b" || true; }'` → = 0
    3. Таблица входов набора записана заново
       Check: `bash -c 'node tools/push-inputs.mjs verify >/dev/null 2>&1 && echo inputs-recorded'` → `inputs-recorded`
- **Readiness sign:** все три проверки отвечают, как названо.
- **Verified by:** `node tools/check-specs.mjs` и `node tools/push-inputs.mjs verify` — код 0.

### 3. Правило RT-3961 в бинарнике

- **Steps:**
    1. Бинарник пропускает возврат своего plan.md из коммита головы и отказывает остальным формам
       Check: `bash -c 'set -o pipefail; bash projects/agent-kit/tests/flow-step-guard.test.sh | tail -1 | grep -q ", 0 провалов$" && echo guard-clean'` → `guard-clean`
    2. Проверка крейта держит то же правило
       Check: `bash -c 'set -o pipefail; $HOME/.cargo/bin/cargo test -q --offline --manifest-path projects/agent-kit/rust/Cargo.toml guard_shell 2>&1 | grep -c "^test result: ok"'` → = 1
- **Readiness sign:** обе проверки отвечают, как названо.
- **Verified by:** `bash projects/agent-kit/tests/flow-step-guard.test.sh` — «, 0 провалов».
