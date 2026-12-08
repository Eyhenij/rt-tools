# План

**Task:** RT-4063 · **Branch:** RT-4063-tokens-scenario-self-build
**Описание фичи:** не нужно — задача правит сценарий дерева; приложения и кит не меняются
**Behaviour:** changes
**Путь:** лёгкий · 10 строк
**Причина:** сценарий `tools/tests/build-tokens-split.test.sh` читает `dist/ui-kit-v2/styles/tokens.css` — результат
чужого шага, а сборка кита внутри `test:affected` заменяет `dist/ui-kit-v2` целиком и токены стирает — запуск CI
48085196971 у PR #4062 и слово владельца «доделай эпик».

## Points

- **A:** CI у PR эпика #4062 красный: шаг «Affected», цель `@rt/workspace:test-hooks`, набор
  `build-tokens-split.test.sh` — «the tokens are not built (pnpm run build:tokens-v2)».
- **This task reaches:** сценарий токенов сам собирает `tokens.css` во временную папку и не читает `dist/`;
  CI у PR эпика зелёный.
- **Sign:** `grep -q 'dist/ui-kit-v2' tools/tests/build-tokens-split.test.sh` выходит с кодом 1; сценарий под
  `CI=1` зелёный; `gh run view` нового запуска CI у #4062 — success; видят исполнитель и владелец.
- **Milestone G of the epic:** PR в `main` без файлов кита, входа и админки проходит CI без снимков, сквозных
  тестов, стендов и образов; эта задача снимает красный запуск, который не даёт влить эпик.
- **Metric:** нет: сценарий зависел от чужого результата сборки.

## Decision

No decision: правка сценария не добавляет ни модуля, ни функции, ни экспорта — сценарий зовёт `sass` тем же
вызовом, что `build:tokens-v2`, и кладёт результат в свою временную папку.

## Task footprint

| What | Where |
| --- | --- |
| Tests (правится) | `tools/tests/build-tokens-split.test.sh` |
| Specs (правится) | `docs/specs/ui-kit-v2/tokens/scenarios.md` |
| Code (только читается) | `tools/build-tokens-split.mjs` |

## What counts as done

- Все шаги совпали по `step N.M`.
- CI у PR эпика #4062 зелёный.

## Stages

### 1. Сценарий собирает токены сам

- **Steps:**
    1. Сценарий не читает `dist/`
       Check: `grep -q 'dist/ui-kit-v2' tools/tests/build-tokens-split.test.sh` → exit 1
    2. Сценарий собирает `tokens.css` из `tokens.package.scss`, и каждый вызов разреза пишет во временную папку
       Check: `awk '/node "\$SPLIT"/ && !/RT_TOKENS_OUT/{n++} /tokens\.package\.scss/{s++} END{print n+0, s+0}' tools/tests/build-tokens-split.test.sh` → `0 1`
    3. Сценарий зелёный под `CI=1`
       Check: `set -o pipefail; CI=1 bash tools/tests/build-tokens-split.test.sh 2>&1 | tail -1` → /, 0 failures$/
    4. Описание сценария SC-UKV-1780 не требует собранных токенов
       Check: `grep -q 'Given the tokens are built' docs/specs/ui-kit-v2/tokens/scenarios.md` → exit 1
- **Readiness sign:** сценарий не зависит от порядка целей и от собранного `dist/`.
- **Verified by:** `CI=1 bash tools/tests/build-tokens-split.test.sh` — «0 failures».

## What this work does not do

- Не меняет `tools/build-tokens-split.mjs` и `build:tokens-v2`.
- Не вводит зависимостей между целями nx.
- Не правит `tools/tests/check-kit-weight-live.test.sh`: в CI он пропущен по той же причине, но вес кита меряет
  отдельный шаг CI «Kit weight» на собранном ките.
- CI у #4062 проверяется после слияния этой задачи в ветку эпика, затем сессия вливает PR эпика по слову
  владельца «влей пр сам после того как ci пойдёт».
