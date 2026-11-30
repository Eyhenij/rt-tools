# Plan

**Task:** RT-3784 · **Branch:** RT-3784-scenario-number-merge
**Путь:** лёгкий · 20 строк
**Spec:** `docs/specs/agent-kit/turn-guards/flow-script/step-mark/spec.md`
**Behaviour:** unchanged — меняется номер сценария и текст журнала пакета, поведение хуков и движка то же

## Points

- **A:** после слияния `main` ветка эпика несёт номер `SC-AK-2032` дважды, `check-specs` красный, и эпик не
  отдаётся в `main`. Строка о шаге дерева-потребителя в описание выпуска не попадает.
- **This task reaches:** ветка эпика проходит набор перед отправкой, а выпуск несёт строку о шаге
  дерева-потребителя.
- **Sign:** `node tools/check-specs.mjs` выходит с кодом 0, блок `## [Unreleased]` журнала называет
  `agent-kit sync --check`.
- **Milestone G of the epic:** три правки куска влиты в `main` и выпущены новой версией
  `@rt-tools/agent-kit`.
- **Metric:** нет: красная проверка описаний после слияния и пропадающая строка выпуска.

## Decision

No decision: ни одного нового символа — меняется номер сценария в описаниях и названиях случаев и добавляется блок журнала.

## Task footprint

| What                  | Where                                                                                                                                |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Specs (правится)      | `docs/specs/agent-kit/turn-guards/flow-script/step-mark/scenarios.md`, `docs/specs/agent-kit/turn-guards/flow-script/scenarios.md`, `docs/specs/agent-kit/turn-guards/flow-script/implementation.md` |
| Laws                  | `docs/constitution/verifiability.md`                                                                                                 |
| Rules                 | `.claude/skills/spec-driven/`                                                                                                        |
| Tests (правится)      | `projects/agent-kit/tests/task-flow-draft-guard.test.sh`, `projects/agent-kit/tests/task-flow-script-steps.test.sh`                  |
| Release (правится)    | `projects/agent-kit/CHANGELOG.md`                                                                                                    |

## What counts as done

- Номер `SC-AK-2032` называет только сценарий ограничителя из `main`, сценарий одобрения плана носит
  `SC-AK-2038` в описаниях и названиях случаев.
- `node tools/check-specs.mjs` выходит с кодом 0.
- Блок `## [Unreleased]` журнала пакета называет шаг дерева-потребителя: удалить записи `AskUserQuestion` и
  `Stop` без модели и повторить `agent-kit sync`.

## Stages

### 1. Номер сценария и строка выпуска

- **Steps:**
    1. Сменить номер сценария эпика на SC-AK-2038 в описаниях и названиях случаев
       Check: `node tools/check-specs.mjs` → exit 0
    2. Прогнать два набора с новым номером
       Check: `set -o pipefail; { VERBOSE=1 bash projects/agent-kit/tests/task-flow-draft-guard.test.sh; VERBOSE=1 bash projects/agent-kit/tests/task-flow-script-steps.test.sh; } 2>&1 | grep -c '^  ok .*SC-AK-2038'` → >= 14
    3. Записать шаг дерева-потребителя в блок Unreleased журнала пакета
       Check: `set -o pipefail; awk '/^## \[Unreleased\]/{f=1;next} /^## /{f=0} f' projects/agent-kit/CHANGELOG.md | grep -c 'agent-kit sync'` → >= 1
- **Readiness sign:** проверка описаний зелёная, строка выпуска стоит в журнале.
- **Verified by:** `node tools/check-specs.mjs` — выход с кодом 0.

## What this work does not do

- Не трогает сценарии и записи RT-3773, пришедшие из `main`.
- Не выпускает пакет: выпуск идёт после слияния PR эпика.
