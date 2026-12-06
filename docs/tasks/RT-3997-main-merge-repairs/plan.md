# План

**Task:** RT-3997 · **Branch:** RT-3997-main-merge-repairs
**Описание фичи:** не нужно — починка проверки и номеров сценариев после слияния, правило уже записано в спеках `turn-guards/plan-read` и `turn-guards/plan-read/plan-drift`
**Behaviour:** changes
**Причина:** две задачи взяли одни номера сценариев параллельно, а `plan-drift` при отправке эпика судит влитую задачу по первому тексту её плана, а не по одобренному, — ветка эпика со свежим `main` не отправляется.

Владелец 06.12.2026 после PR #3996: «подтяни свежий мейн во все свои рабочие ветки». Слияние `origin/main` в
ветку эпика RT-3991 — коммит eb2936ab8, от него взята эта ветка. Починки идут здесь по правилу `git-workflow`.

## Points

- **A:** набор перед отправкой ветки эпика со свежим `main` красный: `check-specs` — 6 номеров SC-AK-2340…2345
  заняты дважды (RT-3960 и RT-3965); `plan-drift-call --push` — 4 файла RT-3960 «вне плана задачи», потому что
  `plan-drift.mjs:epicFault` читает план из коммита, который его добавил.
- **This task reaches:** сценарии RT-3960 стоят под номерами SC-AK-2400…SC-AK-2405, номер выдан один раз;
  `plan-drift` на ветке эпика судит влитую задачу по последней версии её плана. После слияния PR в ветку эпика
  она несёт свежий `main` и отправляется. Заодно снят источник ложных отказов `plan-drift` при отправке любой
  ветки эпика, задача которой правила план до одобрения.
- **Sign:** после слияния PR и отправки ветки эпика `git fetch -q && git merge-base --is-ancestor origin/main
  origin/RT-3991-plan-approval-from-main` кончается кодом 0 — ветка эпика на сервере несёт свежий `main`. До
  этого: `node tools/check-specs.mjs` — код 0; `bash projects/agent-kit/tests/plan-drift.test.sh` — «0
  провалов» со случаем SC-AK-2406. Видят исполнитель и владелец.
- **Milestone G of the epic:** не двигает; снимает препятствие — без отправки ветки эпика веху G нечем мерить.
- **Metric:** красных проверок набора на ветке эпика после слияния `main`: 2 → 0.

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | `projects/agent-kit/assets/checks/plan-drift.mjs:epicFault` — план влитой задачи берётся в последней версии на стороне задачи: коммит, который последним трогал `docs/tasks/<branch>/plan.md` на `parents[1]`, а если он снял папку — его родитель; так же, как уже берётся ход работы рядом. Остальное в модуле не меняется. Перенумерация — заголовки и привязки SC-AK-2340…2345 в `docs/specs/agent-kit/turn-guards/plan-read/scenarios.md`, `docs/specs/agent-kit/turn-guards/plan-read/implementation.md`, `docs/specs/agent-kit/turn-guards/flow-script/guard/spec.md` и подписи случаев `projects/agent-kit/tests/plan-window-last.test.sh` получают SC-AK-2400…2405 по порядку, и запись архива `docs/archive/RT-3960-window-last-full-path.md` тоже; шапка `projects/agent-kit/tests/plan-drift.test.sh` называет SC-AK-2406. Последняя версия плана — не всегда одобренная: план, правленный после одобрения без нового кода, `plan-drift` на ветке задачи не судит. Это предел, он записывается в спеку `plan-drift` строкой «What is not here». Планы эпика (`docs/plans/plan-approval-from-main.md`, `docs/plans/plan-approval-once-findings.md`) получили первым коммитом ветки слово владельца о вехе G «Оставить на задачу», строки RT-3960 и RT-3997 состава и разбор правил по RT-3960: в ветку эпика своих правок не коммитят |
| Dependencies | `plan-drift.mjs` импортов не берёт и не получает; его читают `plan-claims.mjs` и `task-flow-script.mjs`, как сейчас. Новых связей нет |
| Coupling | `projects/agent-kit/assets/checks/plan-drift.mjs` исходящие 0 → 0; циклов нет |
| Patterns | паттерна нет: одна строка выбора коммита, тот же приём уже стоит строкой ниже для хода работы |
| Terms | слов нет новых: «план задачи», «ход работы», «ветка эпика» стоят в спеке `plan-drift` |
| Input | влитая задача, план которой правился после первого коммита: файл, добавленный правкой следа, не «вне плана» (SC-AK-2406); файл вне обеих версий плана — по-прежнему «вне плана»; задача с одним коммитом плана — как прежде (SC-AK-2180). Набор `projects/agent-kit/tests/plan-drift.test.sh`. Сценарии RT-3960 сменяют номера, прежние остаются за RT-3965; 2406 — случай этой задачи. Номера: новые: SC-AK-2400…SC-AK-2406 |
| Bounds | слова отказов `plan-drift`, порядок проверок эпика и судьба задач до первого коммита с хуком не меняются; спека `start-output` и номера RT-3965 не трогаются |
| Priority | надёжность важнее краткости: одобренный план — последний текст, проверка судит по нему |
| Budget | `projects/agent-kit/assets/checks/plan-drift.mjs` до 310; `projects/agent-kit/tests/plan-drift.test.sh` до 420; `projects/agent-kit/tests/plan-window-last.test.sh` до 240; новых файлов кода: 0; новых зависимостей: 0 |

## Task footprint

| What | Where |
| --- | --- |
| Specs (правится) | `docs/specs/agent-kit/turn-guards/plan-read/scenarios.md` |
| Specs (правится) | `docs/specs/agent-kit/turn-guards/plan-read/implementation.md` |
| Specs (правится) | `docs/specs/agent-kit/turn-guards/flow-script/guard/spec.md` |
| Specs (правится) | `docs/specs/agent-kit/turn-guards/plan-read/plan-drift/spec.md` |
| Specs (правится) | `docs/specs/agent-kit/turn-guards/plan-read/plan-drift/scenarios.md` |
| Specs (правится) | `docs/specs/agent-kit/turn-guards/plan-read/plan-drift/implementation.md` |
| Archive (правится) | `docs/archive/RT-3960-window-last-full-path.md` |
| Plans (правится) | `docs/plans/plan-approval-from-main.md` |
| Plans (правится) | `docs/plans/plan-approval-once-findings.md` |
| Code (правится) | `projects/agent-kit/assets/checks/plan-drift.mjs` |
| Tests (правится) | `projects/agent-kit/tests/plan-drift.test.sh` |
| Tests (правится) | `projects/agent-kit/tests/plan-window-last.test.sh` |
| Laid copies (правится) | `tools/plan-drift.mjs` |

Копию в `tools/` пишет `pnpm run agent-kit:sync`.

## What counts as done

- `node tools/check-specs.mjs` кончается кодом 0: SC-AK-2340…2345 стоят только в `start-output`.
- `plan-drift` на ветке эпика берёт последнюю версию плана влитой задачи; случай SC-AK-2406 в наборе.
- `pnpm run agent-kit:check` проходит.
- После слияния PR ветка эпика отправлена:
  `git merge-base --is-ancestor origin/main origin/RT-3991-plan-approval-from-main` — код 0.

## Stages

### 1. Номера сценариев RT-3960

- **Steps:**
    1. Сценарии RT-3960 в спеке и в наборе — SC-AK-2400…2405
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/plan-window-last.test.sh 2>&1 | grep -cE 'ok +SC-AK-240[0-5] '` → >= 30
    2. Номера выданы один раз
       Check: `node tools/check-specs.mjs >/dev/null 2>&1 && grep -cE '^### SC-AK-240[0-5] ' docs/specs/agent-kit/turn-guards/plan-read/scenarios.md` → = 6
- **Readiness sign:** `check-specs` без расхождений.
- **Verified by:** `node tools/check-specs.mjs >/dev/null 2>&1 && grep -cE '^### SC-AK-240[0-5] ' docs/specs/agent-kit/turn-guards/plan-read/scenarios.md` — число 6.

### 2. Последняя версия плана в plan-drift

- **Steps:**
    1. Ветка эпика судит влитую задачу по последней версии её плана
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/plan-drift.test.sh 2>&1 | grep -cE 'ok +SC-AK-2406 '` → >= 2
    2. Копия совпадает с пакетом, спека plan-drift называет правило
       Check: `pnpm run agent-kit:check >/dev/null 2>&1 && grep -cE '^### SC-AK-2406 ' docs/specs/agent-kit/turn-guards/plan-read/plan-drift/scenarios.md` → = 1
- **Readiness sign:** случай SC-AK-2406 зелёный, `agent-kit:check` проходит.
- **Verified by:** `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/plan-drift.test.sh 2>&1 | grep -cE 'ok +SC-AK-2406 '` — число не меньше 2.

## What this work does not do

- Задачи эпика RT-3961, RT-3962, RT-3995 и находки разбора правил.
- Номера сценариев RT-3965 и его спека.
- Ветка `RT-3942-workcopy-plan-window`: не своя, стоит в копии `.claude/worktrees/RT-3871` на базе
  `RT-3869-tree-profile` со своей сессией.
- Суд плана, правленного после одобрения без нового кода, — предел, записан в спеке `plan-drift`.
