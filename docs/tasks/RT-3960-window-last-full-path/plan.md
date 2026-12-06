# План

**Task:** RT-3960 · **Branch:** RT-3960-window-last-full-path
**Draft:** `docs/specs/agent-kit/proposed/plan-window-last/`
**Behaviour:** changes
**Причина:** окно одобрения открывается раньше красного запуска проверок и на каждой задаче, поэтому владелец одобряет один план несколько раз — 115 окон за 14.11–05.12.2026, слово владельца «исправь процесс составления плана».

RT-3960 — первая задача эпика RT-3991 после RT-3977. Порядок назвал владелец: «Роли → plan-red → окно». Где
окно, он решил в меню 06.12.2026: «На каждой задаче, один раз».

## Points

- **A:** `flow-plan.mjs:runPlanRed` пишет отметку только после ответа владельца в записи сессии. Поэтому окно идёт
  раньше красного запуска проверок. Красная проверка, найденная после окна, ведёт к правке plan.md и ко второму
  окну. Окно о тексте, который отметка уже держит, проходит `plan-ask-call`. Набор ролей назван в двух константах:
  `flow-plan.mjs:ROLES` (две роли) и `flow-plan.mjs:PATH_ROLES` (три роли).
- **This task reaches:** роли читают план, `plan-red` запускает проверки красными без ответа владельца и пишет запись
  готовности. Только после неё на любом пути открывается одно окно о тексте плана. После ответа `plan-red` пишет
  отметку и проверки снова не запускает. Окно до записи готовности и окно о тексте, который отметка держит,
  отказаны. Набор ролей пути назван в одном месте. PR идёт в ветку эпика `RT-3991-plan-approval-from-main`: там это
  видно после слияния, на `main` — после PR эпика, в других деревьях — после выпуска пакета в RT-3962.
- **Sign:** `bash projects/agent-kit/tests/plan-window-last.test.sh 2>&1 | tail -1` кончается строкой «0 провалов» и
  держит случаи SC-AK-2340…SC-AK-2345. Видят исполнитель и владелец в выводе набора.
- **Milestone G of the epic:** за 7 дней после выпуска — не больше одного окна одобрения на задачу и ни одной серии
  больше трёх отказов `plan-drift-stop` подряд (`docs/plans/plan-approval-from-main.md`, эпик RT-3991). Задача
  ставит окно после красного запуска и отказывает повтору окна о том же тексте. Измерение — работа RT-3962.
- **Metric:** окна одобрения на задачу, снижение. Исходное значение: 115 окон за 14.11–05.12.2026, один план одобрен
  8 раз. Снижение дают два хода: окно после красного запуска и отказ окну о тексте, который отметка держит.
  Измерение по записям сессий — команда в плане RT-3962.

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | `projects/agent-kit/assets/checks/flow-plan.mjs:PATH_ROLES` — единственное место набора ролей: `{ full: ['product-strategist', 'goal-critic', 'qa-engineer'], light: ['qa-engineer'] }`. `projects/agent-kit/assets/checks/flow-plan.mjs:pathRoles` выбирает набор по `lightOf`, минус `rolesOff` и роли без файла, как сейчас; смысл `lightOf` не меняется. `projects/agent-kit/assets/checks/flow-plan.mjs:ROLES` и `projects/agent-kit/assets/checks/flow-plan.mjs:rolesOfPlan` удаляются. `projects/agent-kit/assets/checks/flow-plan.mjs:approvingEntry` остаётся: `runPlanRed` берёт им ответ после окна. По умолчанию он берёт `PATH_ROLES.full`; `uncounted` и ветка `since` остаются со своим вызывающим. `projects/agent-kit/assets/checks/flow-plan.mjs:runPlanRed` не требует ответа владельца. Порядок такой: правка на диске, решение, строка договорённости, чтение ролей пути (`planProofFault` по `pathRoles`), красный запуск. Красный запуск берёт итоги записи готовности или отметки того же отпечатка и проверки тогда не запускает. Потом `runPlanRed` пишет запись готовности `{ plan, red, planSha256, planPath }`. Если в записи сессии стоит ответ окна точной формы о том же отпечатке после вызовов ролей пути, она пишет отметку в том же вызове. Иначе она кончается кодом 0 и называет `plan-window`. Решение плана она судит, когда отметка не держит текст (`approvalFault`), а не когда файла отметки нет. `projects/agent-kit/assets/checks/flow-plan.mjs:writtenPlanProblem` пропускает запись plan.md только при отметке, которая держит записываемый текст. Файл отметки сам по себе запись не пропускает. Заявления плана запись и `plan-red` судят на коммите начала работы, как окно (`plan-commands.mjs:ownPlan`, `sha: plan.sha`): запись и `plan-red` берут один коммит — `git.addedBy` (`planOfBranch(...).sha`, `planTextAt(...).base` окна), на первой записи — HEAD. Объект git запись получает аргументом: вызов `written` открывает его так же, как `flow-step.mjs` (`source('git.mjs')`), и новой статической связи нет. `projects/agent-kit/assets/checks/flow-plan.mjs:planAskInput` отдаёт ещё `ready(branch)`. `projects/agent-kit/assets/checks/plan-commands.mjs:planAsk` отказывает окну о плане задачи в трёх случаях. Первый — отметка держит текущий текст. Второй — нет записи готовности с отпечатком текущего текста; отказ называет `plan-red`. Третий — в записи сессии уже стоит одобряющий ответ окна точной формы о текущем отпечатке (тот, который берёт `approvingEntry`); отказ называет `plan-red`, который пишет отметку по этому ответу. Ответ «Не одобряю» и любой другой окно не отказывают: владелец может одобрить тот же текст во втором окне. Выход из режима плана и окно не о плане судятся как сейчас. `projects/agent-kit/assets/task-flow/source/marks.mjs:ready` и `projects/agent-kit/assets/task-flow/source/marks.mjs:writeReady` — запись готовности `rt-kit/ready/<branch>.json` рядом с отметкой. `projects/agent-kit/assets/checks/flow-guard.mjs:shellGuards` запрещает запись в `rt-kit/ready/` командой оболочки, как в `steps` и `approval`. `projects/agent-kit/assets/checks/plan-run.mjs:snapshot` смотрит и `ready/`: запуск, который подделал запись готовности, называется `DIRTY` |
| Dependencies | `plan-commands.mjs` берёт `ready(branch)` из контекста, который строит `flow-plan.mjs:planAskInput`. `flow-plan.mjs` берёт `approvalFault` из `flow-step.mjs` и `lightOf` из `plan-commands.mjs`, как сейчас. `marks.mjs` импортов не берёт. `records.mjs:approvalFault` и `tools/review-path.mjs` не меняются: движок читает от команды пути только ответ `none`. Новых связей нет, циклов нет |
| Coupling | `projects/agent-kit/assets/checks/flow-plan.mjs` исходящие 10 → 10; `projects/agent-kit/assets/checks/plan-commands.mjs` исходящие 6 → 6; `projects/agent-kit/assets/checks/plan-run.mjs` исходящие 2 → 2; `projects/agent-kit/assets/checks/flow-guard.mjs` исходящие 4 → 4; `projects/agent-kit/assets/task-flow/source/marks.mjs` исходящие 0 → 0; циклов нет |
| Patterns | Information Expert — `projects/agent-kit/assets/checks/flow-plan.mjs:pathRoles`; какие роли нужны плану, знает одна функция, окно и `plan-red` спрашивают её; отброшено: свой список ролей в каждом читателе. Repository — `projects/agent-kit/assets/task-flow/source/marks.mjs:writeReady`; запись готовности лежит с отметками в общем каталоге git и пишется только движком; отброшено: поле готовности внутри файла отметки, которое старые читатели прочли бы как отметку |
| Terms | «запись готовности» — `.git/rt-kit/ready/<branch>.json`: отпечаток текста плана красного запуска и его красные итоги. «лёгкий путь» — ответ `none` команды `planRolesCommand` главной ветки (в этом дереве `review-path.mjs --roles`); любой другой ответ и любая ошибка — полный путь. Слова вводятся в `plan-read/spec.md` при слиянии черновика |
| Input | `plan-red` без ответа владельца на полном и на лёгком пути: роли пути прочли, проверки красные — запись готовности, отметки нет, код 0. Без чтения ролей пути или с зелёной проверкой записи нет. Запись готовности командой оболочки отказана (SC-AK-2340). Окно о плане без записи готовности или с записью другого отпечатка — отказ, который называет `plan-red`; на лёгком пути так же (SC-AK-2341). Окно о тексте, который отметка держит, — отказ; окно, когда одобряющий ответ окна о текущем отпечатке уже стоит в записи, — отказ, который называет `plan-red`; после ответа «Не одобряю» окно стоит; окно не о плане и `ExitPlanMode` — как прежде (SC-AK-2342). После окна точной формы `plan-red` берёт итоги записи готовности и пишет отметку. Ответ о другом отпечатке отметку не даёт. Ответ, уже стоящий в записи, — отметка за один вызов (SC-AK-2343). Набор ролей пути: полный — три роли, лёгкий — `qa-engineer`; ответ ждётся после вызовов ролей пути (SC-AK-2344). Запись plan.md и `plan-red` при отметке, которая не держит текст после правки plan.md, судят решение, заявления и причину; держащая отметка их не судит; заявления судятся на коммите начала работы, номер сценария, который работа уже записала заголовком, не отказан (SC-AK-2345). Меняют смысл SC-AK-1411, SC-AK-1873, SC-AK-1950, SC-AK-1973, SC-AK-2129, SC-AK-2131, SC-AK-2139, SC-AK-2269, SC-AK-2271, SC-AK-2273 и SC-AK-2274: окно в их случаях получает запись готовности, а окно при держащей отметке (`HOLDS=true`) ждёт отказа. Наборы `projects/agent-kit/tests/plan-window-last.test.sh`, `projects/agent-kit/tests/flow-approval.test.sh`, `projects/agent-kit/tests/task-flow-script-steps.test.sh`, `projects/agent-kit/tests/plan-proof.test.sh`, `projects/agent-kit/tests/flow-decision.test.sh`, `projects/agent-kit/tests/cause-steps.test.sh`, `projects/agent-kit/tests/plan-handed.test.sh`. `tools/spec-common.mjs` берёт не больше четырёх цифр номера, а номера 2340…2345 не стоят ни в одной ветке `git for-each-ref`. Номера: новые: SC-AK-2340…SC-AK-2345 |
| Bounds | форма окна точной формы, `plan-window`, `plan-read`, `plan-run` и строка `PLAN-RUN-END` не меняются. Отметка плана эпика (`flow-plan.mjs:epicRed`) идёт как сейчас. Отметку держит только текст plan.md, как в RT-3977; `records.mjs:approvalFault` не меняется. Смысл `lightOf` и ответ `review-path.mjs` не меняются. Отметку и запись готовности пишет только движок |
| Priority | один вопрос владельцу о каждом тексте плана важнее раннего окна: окно — последний шаг этапа плана. Отметка без ответа владельца не пишется ни на одном пути |
| Budget | `projects/agent-kit/assets/checks/flow-plan.mjs` до 500; `projects/agent-kit/assets/checks/plan-commands.mjs` до 290; `projects/agent-kit/assets/checks/plan-run.mjs` до 180; `projects/agent-kit/assets/checks/flow-guard.mjs` до 500; `projects/agent-kit/assets/task-flow/source/marks.mjs` до 70; `projects/agent-kit/tests/plan-window-last.test.sh` до 300; `projects/agent-kit/tests/flow-approval.test.sh` до 160; `projects/agent-kit/tests/task-flow-script-steps.test.sh` до 500; `projects/agent-kit/tests/plan-proof.test.sh` до 500; `projects/agent-kit/tests/flow-decision.test.sh` до 210; `projects/agent-kit/tests/cause-steps.test.sh` до 140; `projects/agent-kit/tests/plan-handed.test.sh` до 120; `projects/agent-kit/tests/real-data/cut-record.mjs` до 325; `projects/agent-kit/tests/flow-doubles.mjs` до 210; `projects/agent-kit/tests/real-data/read-record.mjs` до 105; новых файлов кода: 0 — новый набор `plan-window-last.test.sh` не считается; новых зависимостей: 0 |

## Task footprint

| What | Where |
| --- | --- |
| Specs (правится) | `docs/specs/agent-kit/proposed/plan-window-last/spec.md` |
| Specs (правится) | `docs/specs/agent-kit/turn-guards/plan-read/spec.md` |
| Specs (правится) | `docs/specs/agent-kit/turn-guards/plan-read/scenarios.md` |
| Specs (правится) | `docs/specs/agent-kit/turn-guards/plan-read/implementation.md` |
| Specs (правится) | `docs/specs/agent-kit/turn-guards/flow-script/spec.md` |
| Specs (правится) | `docs/specs/agent-kit/turn-guards/flow-script/implementation.md` |
| Specs (правится) | `docs/specs/agent-kit/turn-guards/flow-script/scenarios.md` |
| Specs (правится) | `docs/specs/agent-kit/turn-guards/flow-script/step-mark/implementation.md` |
| Specs (правится) | `docs/specs/agent-kit/turn-guards/flow-script/step-mark/scenarios.md` |
| Specs (правится) | `docs/specs/agent-kit/turn-guards/flow-script/guard/scenarios.md` |
| Specs (правится) | `docs/specs/agent-kit/turn-guards/flow-script/guard/spec.md` |
| Specs (правится) | `docs/specs/agent-kit/turn-guards/flow-script/guard/implementation.md` |
| Plans (правится) | `docs/plans/plan-approval-from-main.md` |
| Code (правится) | `projects/agent-kit/assets/checks/flow-plan.mjs` |
| Code (правится) | `projects/agent-kit/assets/checks/plan-commands.mjs` |
| Code (правится) | `projects/agent-kit/assets/checks/plan-run.mjs` |
| Code (правится) | `projects/agent-kit/assets/checks/flow-guard.mjs` |
| Code (правится) | `projects/agent-kit/assets/task-flow/source/marks.mjs` |
| Code | `projects/agent-kit/assets/checks/plan-proof.mjs`, `projects/agent-kit/assets/checks/flow-step.mjs`, `projects/agent-kit/assets/checks/task-flow-script.mjs`, `projects/agent-kit/assets/task-flow/source/records.mjs`, `tools/review-path.mjs` |
| Tests (правится) | `projects/agent-kit/tests/plan-window-last.test.sh` |
| Tests (правится) | `projects/agent-kit/tests/flow-approval.test.sh` |
| Tests (правится) | `projects/agent-kit/tests/task-flow-script-steps.test.sh` |
| Tests (правится) | `projects/agent-kit/tests/plan-proof.test.sh` |
| Tests (правится) | `projects/agent-kit/tests/flow-decision.test.sh` |
| Tests (правится) | `projects/agent-kit/tests/flow-doubles.mjs` |
| Tests (правится) | `projects/agent-kit/tests/real-data/read-record.mjs` |
| Tests (правится) | `projects/agent-kit/tests/cause-steps.test.sh` |
| Tests (правится) | `projects/agent-kit/tests/plan-handed.test.sh` |
| Tests (правится) | `projects/agent-kit/tests/real-data/cut-record.mjs` |
| Tests | `projects/agent-kit/tests/approval-holds.test.sh`, `projects/agent-kit/tests/owner-waits-replay.test.sh`, `tools/tests/review-path.test.sh` |
| Laid copies (правится) | `tools/flow-plan.mjs`, `tools/plan-commands.mjs`, `tools/plan-run.mjs`, `tools/flow-guard.mjs`, `tools/task-flow/source/marks.mjs` |
| Rules | `projects/agent-kit/assets/rules/task-flow.md`, `projects/agent-kit/assets/pitfalls/task-flow-plan.md`, `.claude/skills/autonomous-work/implementation.md` |

Копии в `tools/` пишет `pnpm run agent-kit:sync`, руками они не правятся. Случаи наборов `plan-proof` и
`task-flow-script-steps` (по 499 строк) переписываются на месте, строка в строку. Новые случаи идут в
`plan-window-last.test.sh`.

## What counts as done

- `plan-red` не требует ответа владельца: на любом пути он судит чтение ролей пути, запускает проверки красными и
  пишет запись готовности с отпечатком текста плана.
- Окно о плане задачи отказано без записи готовности текущего текста и при отметке, которая держит текущий текст.
  Отказ без записи готовности называет `plan-red`.
- После окна точной формы `plan-red` пишет отметку по ответу владельца и не запускает проверки снова.
- Набор ролей пути назван только в `flow-plan.mjs:PATH_ROLES`. `ROLES` и `rolesOfPlan` удалены, их статьи
  привязаны к `pathRoles`.
- Запись plan.md и `plan-red` пропускают суд решения только при отметке, которая держит текст, а заявления судят на
  коммите начала работы.
- `cut-record.mjs --self-test` берёт три роли полного пути и проходит.
- Черновик `proposed/plan-window-last` влит в `turn-guards/plan-read` и снят. Пункт B2 плана эпика говорит «окно на
  каждой задаче, один раз». Сценарии SC-AK-2340…SC-AK-2345 стоят заголовками в `plan-read/scenarios.md`.
- `pnpm run agent-kit:check` проходит, `pnpm run agent-kit:hooks` кончается без провалов.

## Stages

Случаи наборов добавляются шаг за шагом: случай следующего шага не пишется раньше этого шага. Под `set -o pipefail`
проверка шага совпадает, только когда весь набор кончается с кодом 0.

### 1. Набор ролей пути и суд по держащей отметке

- **Steps:**
    1. `flow-plan.mjs:PATH_ROLES` по пути, `ROLES` и `rolesOfPlan` удалены, их читатели берут `pathRoles`
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/plan-window-last.test.sh 2>&1 | grep -cE 'ok +SC-AK-2344 '` → >= 3
    2. Запись plan.md и `plan-red` судят решение при отметке, которая не держит текст
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/plan-window-last.test.sh 2>&1 | grep -cE 'ok +SC-AK-2345 '` → >= 3
- **Readiness sign:** имена ролей пути стоят только в `PATH_ROLES`; старая отметка не снимает суд нового текста.
- **Verified by:** `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/plan-window-last.test.sh 2>&1 | grep -cE 'ok +SC-AK-234[45] '` — число не меньше 6.

### 2. plan-red до окна

- **Steps:**
    1. `plan-red` без ответа пишет запись готовности, `marks.mjs:writeReady`, страж и `plan-run` берегут её
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/plan-window-last.test.sh 2>&1 | grep -cE 'ok +SC-AK-2340 '` → >= 4
    2. После окна `plan-red` берёт итоги записи готовности и пишет отметку по ответу владельца
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/plan-window-last.test.sh 2>&1 | grep -cE 'ok +SC-AK-2343 '` → >= 3
    3. Случаи `plan-red` набора шагов переписаны под запись готовности
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/task-flow-script-steps.test.sh 2>&1 | grep -cE 'ok +plan: SC-AK-(1411|1873|1950|2139) .*готовност'` → >= 3
- **Readiness sign:** `plan-red` кончается записью готовности без ответа владельца и отметкой после окна.
- **Verified by:** `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/plan-window-last.test.sh 2>&1 | grep -cE 'ok +SC-AK-234[03] '` — число не меньше 7.

### 3. Окно последним и спека

- **Steps:**
    1. Окно о плане без записи готовности текущего текста отказано, отказ называет `plan-red`
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/plan-window-last.test.sh 2>&1 | grep -cE 'ok +SC-AK-2341 '` → >= 3
    2. Окно о тексте, который отметка держит, и окно после одобряющего ответа отказаны, после «Не одобряю» окно стоит
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/plan-window-last.test.sh 2>&1 | grep -cE 'ok +SC-AK-2342 '` → >= 4
    3. Случаи окна набора `plan-proof` переписаны под запись готовности
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/plan-proof.test.sh 2>&1 | grep -cE 'ok +SC-AK-21(29|31) .*готовност'` → >= 2
    4. Черновик влит в `plan-read` и снят, пункт B2 плана эпика переписан, статьи о `rolesOfPlan` перепривязаны
       Check: `test ! -e docs/specs/agent-kit/proposed/plan-window-last/spec.md && ! grep -qE 'без окна|только на полном пути' docs/plans/plan-approval-from-main.md docs/specs/agent-kit/turn-guards/plan-read/spec.md && ! grep -qiE 'full path only|light path.*no window|writes the mark itself' docs/specs/agent-kit/turn-guards/plan-read/spec.md && ! grep -qF 'with no approval mark' docs/specs/agent-kit/turn-guards/flow-script/guard/implementation.md && ! grep -qF 'flow-plan.mjs:rolesOfPlan' docs/specs/agent-kit/turn-guards/flow-script/step-mark/implementation.md && grep -cE '^### SC-AK-234[0-5] ' docs/specs/agent-kit/turn-guards/plan-read/scenarios.md` → = 6
    5. Копии совпадают с пакетом, семь наборов плана кончаются без провалов
       Check: `set -o pipefail; pnpm run agent-kit:check >/dev/null 2>&1 && { VERBOSE=1 bash projects/agent-kit/tests/plan-window-last.test.sh 2>&1 | tail -1; VERBOSE=1 bash projects/agent-kit/tests/flow-approval.test.sh 2>&1 | tail -1; VERBOSE=1 bash projects/agent-kit/tests/task-flow-script-steps.test.sh 2>&1 | tail -1; VERBOSE=1 bash projects/agent-kit/tests/plan-proof.test.sh 2>&1 | tail -1; VERBOSE=1 bash projects/agent-kit/tests/flow-decision.test.sh 2>&1 | tail -1; VERBOSE=1 bash projects/agent-kit/tests/cause-steps.test.sh 2>&1 | tail -1; VERBOSE=1 bash projects/agent-kit/tests/plan-handed.test.sh 2>&1 | tail -1; } | grep -cE ': [0-9]+ ok, 0 провалов$'` → = 7
- **Readiness sign:** окно открывается на каждом пути один раз, после записи готовности и до отметки; спека держит
  сценарии; `agent-kit:check` проходит.
- **Verified by:** `set -o pipefail; pnpm run agent-kit:check >/dev/null 2>&1 && { VERBOSE=1 bash projects/agent-kit/tests/plan-window-last.test.sh 2>&1 | tail -1; VERBOSE=1 bash projects/agent-kit/tests/flow-approval.test.sh 2>&1 | tail -1; VERBOSE=1 bash projects/agent-kit/tests/task-flow-script-steps.test.sh 2>&1 | tail -1; VERBOSE=1 bash projects/agent-kit/tests/plan-proof.test.sh 2>&1 | tail -1; VERBOSE=1 bash projects/agent-kit/tests/flow-decision.test.sh 2>&1 | tail -1; VERBOSE=1 bash projects/agent-kit/tests/cause-steps.test.sh 2>&1 | tail -1; VERBOSE=1 bash projects/agent-kit/tests/plan-handed.test.sh 2>&1 | tail -1; } | grep -cE ': [0-9]+ ok, 0 провалов$'` — число 7.

## What this work does not do

- Одно чтение шагов плана и проверки без тупиков — RT-3961, черновик `proposed/plan-steps-one-reading`.
- Тексты правил — RT-3962. После этой задачи неверна строка действия состояния `задача-взята` «write the plan; once
  the owner approves it, run plan-red». Она стоит в `projects/agent-kit/assets/rules/task-flow.md:21`,
  `projects/agent-kit/assets/task-flow/flow.md:15`, `projects/agent-kit/assets/task-flow/flow.js:101` и
  `projects/agent-kit/assets/hooks/facts-flow.sh:72`. Неверен и пункт `projects/agent-kit/assets/pitfalls/task-flow-plan.md:24`
  об ответе, который `plan-red` берёт до окна. Их правит RT-3962.
- `tools/review-path.mjs` и его набор не меняются: движок читает от команды пути только ответ `none`.
- Наборы `owner-waits-replay` (58 с), `flow-plan-forms` (24 с) и `approval-holds` (10 с) не стоят в строке Input. Их
  держит `pnpm run agent-kit:hooks` перед отправкой.
- Правильность находок ролей и ревью результата.
