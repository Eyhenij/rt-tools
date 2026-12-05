# План

**Задача:** RT-3935 · **Ветка:** RT-3935-plan-run-defects
**Spec:** `docs/specs/agent-kit/turn-guards/plan-read/`
**Behaviour:** changes

## Точки

- **A:** запуск плана ролью ждёт 540 с, а сессия уводит вызов длиннее 180 с в фон, и окно такой запуск не
  засчитывает. Отказ говорит «the run is timeout» и не называет ни шаг, ни набор. Замену проверки шага из хода
  работы запуск плана не видит и гоняет прежнюю команду. Проверка шага `gh pr view` записана как команда
  работы, и план с ней не записывается. На RT-3926 роль запускала план пять раз, и план показан владельцу лишний
  раз.
- **This task reaches:** запуск плана кончается за 150 с; место, где кончился предел, названо строкой
  `STEP <n> timeout` или `SUITE <path> timeout` и в отказе окна. Запуск берёт заменённую проверку шага.
  Командой работы считаются тринадцать пишущих подкоманд `gh pr`, и `-R`/`--repo` их не прячет.
- **Sign:** сценарии SC-AK-2184 и SC-AK-2185 в `bash projects/agent-kit/tests/plan-proof.test.sh` и SC-AK-2186
  в `bash projects/agent-kit/tests/task-flow-script-steps.test.sh`, оба набора с 0 провалов.
- **Milestone G of the epic:** выпуск пакета с законом и механизмами эпика RT-3913, поднятый в деревьях; эта
  задача — точка B1.
- **Metric:** показы одного плана владельцу из-за запуска плана, который окно не засчитало: вниз, цель 0,
  база 2 (RT-3926, 04.12).

## Решение

| Part | What is chosen |
| --- | --- |
| Modules | `projects/agent-kit/assets/checks/plan-run.mjs:runPlanText` — запуск плана: предел, строка места предела, замена проверки; `projects/agent-kit/assets/checks/plan-proof.mjs:runProof` — доказательство запуска называет шаг или набор, где кончился предел; `projects/agent-kit/assets/checks/flow-data.mjs:commandHead` — голова команды снимает `-R`/`--repo` после `gh pr`; `projects/agent-kit/assets/task-flow/flow.js` — список `write` называет пишущие подкоманды `gh pr` |
| Dependencies | `plan-run.mjs` берёт `replacedCheck` из `flow-step.mjs`, откуда уже берёт `runCheck`; `plan-proof.mjs` ничего не импортирует; `flow-data.mjs` новых импортов не берёт; `flow.js` — данные без импортов |
| Coupling | `projects/agent-kit/assets/checks/plan-run.mjs` исходящие 2 → 2; `projects/agent-kit/assets/checks/plan-proof.mjs` исходящие 0 → 0; `projects/agent-kit/assets/checks/flow-data.mjs` исходящие 1 → 1; `projects/agent-kit/assets/task-flow/flow.js` исходящие 0 → 0; `projects/agent-kit/tests/plan-proof.test.sh` исходящие 1 → 1; `projects/agent-kit/tests/task-flow-script-steps.test.sh` исходящие 2 → 2 |
| Patterns | паттерна нет: правки внутри готовых функций, новых модулей и ветвлений по виду нет |
| Terms | новых слов нет: предел, замена проверки, команда работы уже стоят в спеке домена |
| Input | план от роли: шаг, чья проверка длиннее предела; набор строки «Вход», который длиннее остатка; шаг с заменой проверки в ходе работы. Проверка шага `gh pr view 1 --json state` проходит; `gh pr merge 1`, `gh pr checkout 1`, `gh pr -R a/b merge 1` отказаны. SC-AK-2184, SC-AK-2185, `projects/agent-kit/tests/plan-proof.test.sh`; SC-AK-2186, `projects/agent-kit/tests/task-flow-script-steps.test.sh` |
| Bounds | строка `PLAN-RUN-END <H> 1/1 timeout` остаётся, её читает `runProof`; запуск по-прежнему ничего не пишет; прочие слова `write` не меняются. Читающие подкоманды `gh pr` (`view`, `list`, `diff`, `checks`, `status`) перестают быть командой работы и для меры сессии «сессия писала в дерево» |
| Priority | надёжность доказательства над полнотой запуска: запуск, оборванный пределом, не засчитан, но называет место |
| Budget | `projects/agent-kit/assets/checks/plan-run.mjs` до 132; `projects/agent-kit/assets/checks/plan-proof.mjs` до 142; `projects/agent-kit/assets/checks/flow-data.mjs` до 142; `projects/agent-kit/assets/task-flow/flow.js` до 242; `tools/plan-run.mjs` до 133; `tools/plan-proof.mjs` до 143; `tools/flow-data.mjs` до 143; `tools/task-flow/flow.js` до 243; new code files: 0; new dependencies: 0 |

## Task footprint

| What              | Where |
| ----------------- | ----- |
| Specs (правится)  | `docs/specs/agent-kit/turn-guards/plan-read/scenarios.md`, `docs/specs/agent-kit/turn-guards/plan-read/implementation.md` |
| Code (правится)   | `projects/agent-kit/assets/checks/plan-run.mjs`, `projects/agent-kit/assets/checks/plan-proof.mjs`, `projects/agent-kit/assets/checks/flow-data.mjs`, `projects/agent-kit/assets/task-flow/flow.js`, `projects/agent-kit/assets/task-flow/flow.md`, `projects/agent-kit/tests/plan-proof.test.sh`, `projects/agent-kit/tests/task-flow-script-steps.test.sh`, `projects/agent-kit/CHANGELOG.md`, `tools/plan-run.mjs`, `tools/plan-proof.mjs`, `tools/flow-data.mjs`, `tools/task-flow/flow.js`, `tools/task-flow/flow.md` |
| Rules             | `.claude/skills/task-flow-plan/` |

## What counts as done

- Запуск плана кончается за 150 с; шаг или набор, на котором кончился предел, назван в выводе и в отказе окна.
- Запуск плана гоняет заменённую проверку шага.
- `gh pr view` как проверка шага проходит; `gh pr merge`, `gh pr checkout` и `gh pr -R a/b merge` отказаны.

## Stages

### 1. Запуск плана

- **Steps:**
    1. Предел запуска плана — 150 с
       Check: `grep -c '^export const PLAN_RUN_LIMIT_MS = 150_000;' projects/agent-kit/assets/checks/plan-run.mjs` → = 1
    2. Шаг, на котором кончился предел, назван одной строкой с номером шага и словом timeout
       Check: `grep -c 'number} timeout' projects/agent-kit/assets/checks/plan-run.mjs` → = 1
    3. Набор, на котором кончился предел, назван строкой с путём и словом timeout
       Check: `grep -c 'path} timeout' projects/agent-kit/assets/checks/plan-run.mjs` → = 1
    4. Запуск берёт проверку шага с заменой из хода работы
       Check: `grep -c 'replacedCheck' projects/agent-kit/assets/checks/plan-run.mjs` → >= 2
    5. Доказательство запуска называет шаг или набор предела
       Check: `grep -cE 'on (step|suite)' projects/agent-kit/assets/checks/plan-proof.mjs` → >= 2
- **Readiness sign:** запуск плана с долгим шагом или набором называет место, с заменой — гоняет новую команду.
- **Verified by:** `bash projects/agent-kit/tests/plan-proof.test.sh` — последняя строка с «0 провалов».

### 2. Команда работы

- **Steps:**
    1. Список `write` называет тринадцать пишущих подкоманд `gh pr` и не называет `gh pr` целиком
       Check: `node -e "const t=require('fs').readFileSync('projects/agent-kit/assets/task-flow/flow.js','utf8');console.log((t.match(/'gh pr [a-z-]+'/g)||[]).length+' '+t.includes(\"'gh pr',\"))"` → `13 false`
    2. Описание хода работы называет те же подкоманды
       Check: `grep -c 'gh pr create, gh pr merge' projects/agent-kit/assets/task-flow/flow.md` → = 1
    3. Голова команды снимает `-R` и `--repo` после `gh pr`
       Check: `grep -c 'repo' projects/agent-kit/assets/checks/flow-data.mjs` → >= 1
- **Readiness sign:** проверка шага `gh pr view` не считается командой работы, `gh pr -R a/b merge` считается.
- **Verified by:** `bash projects/agent-kit/tests/task-flow-script-steps.test.sh` — последняя строка с «0 провалов».

### 3. Сценарии, спека, журнал, раскладка

- **Steps:**
    1. Сценарии SC-AK-2184 и SC-AK-2185 в наборе plan-proof
       Check: `grep -c 'SC-AK-218[45]' projects/agent-kit/tests/plan-proof.test.sh` → >= 4
    2. Сценарий SC-AK-2186 в наборе шагов
       Check: `grep -c 'SC-AK-2186' projects/agent-kit/tests/task-flow-script-steps.test.sh` → >= 2
    3. Сценарии в спеке домена
       Check: `grep -c '^### SC-AK-218[456]' docs/specs/agent-kit/turn-guards/plan-read/scenarios.md` → = 3
    4. Строка в журнале пакета
       Check: `grep -c 'Запуск плана кончается за 150 с' projects/agent-kit/CHANGELOG.md` → = 1
    5. Раскладка несёт новый предел
       Check: `grep -c '^export const PLAN_RUN_LIMIT_MS = 150_000;' tools/plan-run.mjs` → = 1
- **Readiness sign:** оба набора зелёные, раскладка сходится с пакетом.
- **Verified by:** `pnpm run agent-kit:check` — «разложенное сходится с пакетом».

## What this work does not do

- Не меняет правку плана после одобрения и занятые номера сценариев — это RT-3934.
- Не меняет предел вызова в фоне у сессии: он задан хостом.
- Не правит текст роли qa о самом долгом пределе запуска — это RT-3938.
