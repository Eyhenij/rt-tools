# Plan

**Task:** RT-3926 · **Branch:** RT-3926-hook-suites-own-git-config
**Behaviour:** unchanged — правятся набор сценариев и запуск наборов, а не хуки и проверки, которые получает дерево с пакетом; владелец: «Исправляй сейчас».
**Path:** полный

## Points

- **A:** PR эпика RT-3886 в главную красный на сервере: случай SC-AK-2170 набора `plan-proof` ждёт отказа окна на
  главной и не получает его. Набор создаёт тестовое дерево `git init -q` без имени ветки. На машине системный
  конфиг git задаёт ветку `main`, на сервере ветка зовётся `master`, и переход на `main` не срабатывает. Проверки
  перед отправкой на машине были зелёными: запуск наборов берёт системный конфиг машины.
- **This task reaches:** набор сам задаёт ветку `main`; запуск наборов на машине не читает системный конфиг git, как
  сервер, и случай, зависящий от него, краснеет до отправки. PR эпика проходит проверки сервера.
- **Sign:** `GIT_CONFIG_NOSYSTEM=1 bash projects/agent-kit/tests/plan-proof.test.sh` → «гейт плана: 68 ok, 0
  провалов»; до правки — 67 ok, 1 провал. Проверки сервера PR эпика зелёные после слияния задачи.
- **Milestone G of the epic:** выпуск 0.45.0 — строка 2 эпика; красный CI держит слияние эпика в главную.
- **Metric:** случаи, красные на сервере и зелёные на машине перед отправкой: вниз, до 0. База — 1 (PR эпика,
  04.12.2026). Мерится сверкой красных случаев CI с последним набором перед отправкой.

## Decision

No decision: правка не добавляет символов — переменная среды `GIT_CONFIG_NOSYSTEM=1` в запусках наборов `projects/agent-kit/tests/run.sh` и `tools/tests/run.sh` и флаг `-b main` у `git init` в наборе `projects/agent-kit/tests/plan-proof.test.sh`.

## Task footprint

| What | Where |
| --- | --- |
| Laws | `docs/constitution/delivery.md` |
| Rules (правится) | `.claude/skills/git-workflow-push/implementation.md` |
| Tests (правится) | `projects/agent-kit/tests/plan-proof.test.sh`, `projects/agent-kit/tests/run.sh`, `tools/tests/run.sh` |

## What counts as done

- Набор `plan-proof` зелёный без системного конфига git.
- Запуск наборов отключает системный конфиг git, и весь набор хуков зелёный.
- Привязка правила «Guard scenarios set the git settings…» называет отключение.

## Stages

### 1. Набор и запуск

- **Steps:**
    1. Набор `plan-proof` создаёт дерево с веткой `main`
       Check: `GIT_CONFIG_NOSYSTEM=1 bash projects/agent-kit/tests/plan-proof.test.sh` → /^гейт плана: \d+ ok, 0 провалов$/
    2. Запуск наборов не читает системный конфиг git
       Check: `grep -c '^export GIT_CONFIG_NOSYSTEM=1$' projects/agent-kit/tests/run.sh` → = 1
    3. Запуск сценариев проверок дерева не читает системный конфиг git
       Check: `grep -c '^export GIT_CONFIG_NOSYSTEM=1$' tools/tests/run.sh` → = 1
- **Readiness sign:** набор зелёный без системного конфига, оба запуска его отключают.
- **Verified by:** `GIT_CONFIG_NOSYSTEM=1 bash projects/agent-kit/tests/plan-proof.test.sh` — 0 провалов.

### 2. Привязка и сервер

Весь набор хуков без системного конфига гоняет набор перед отправкой (`nx affected -t test-hooks` и
`tools/tests/run.sh`): шагом плана он не стоит, потому что идёт дольше, чем держит вызов прогона плана.

- **Steps:**
    1. Привязка правила называет отключение системного конфига
       Check: `grep -c 'GIT_CONFIG_NOSYSTEM' .claude/skills/git-workflow-push/implementation.md` → >= 1
    2. После слияния задачи в ветку эпика проверки сервера PR эпика зелёные
       Check: `gh run list --branch RT-3886-plan-approval-after-review --workflow ci.yml --limit 1 --json conclusion --jq '.[0].conclusion'` → `success`
- **Readiness sign:** набор перед отправкой зелёный на машине в условиях сервера, и PR эпика зелёный на сервере.
- **Verified by:** набор перед отправкой зелёный; последний прогон CI ветки эпика — `success`.

## What this work does not do

- Не изолирует глобальный конфиг git и переменные GitHub: случай, зависящий от них, — отдельной задачей.
- Не правит изъяны движка закрытия задачи, найденные на RT-3915: они идут задачей эпика #3913.
