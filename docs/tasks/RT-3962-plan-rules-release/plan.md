# План

**Task:** RT-3962 · **Branch:** RT-3962-plan-rules-release
**Описание фичи:** не нужно — правка текстов правил, одна команда счёта со своим набором и выпуск пакета;
каждое место названо в карточке #3962 и в плане эпика RT-4005
**Behaviour:** changes
**Причина:** тексты правил об этапе плана называют порядок и требования, которых код не держит, — исполнитель
получает отказ окна на каждой задаче, а вехе G нечем считаться — карточка #3962 и план эпика RT-4005, точки B3 и G.

## Points

- **A:** действие состояния `задача-взята` в описании движка, хуке фактов, правиле `task-flow` и карте хода
  велит «once the owner approves it, run plan-red», а код требует роли и `plan-red` до окна; ручную копию
  действий в хуке фактов ничто не сверяет с описанием; лёгкий путь назван «read by no role», код требует чтения
  `qa-engineer`; холодная часть `task-flow-plan` обещает засчитать ответ до правки плана, код его снимает;
  каталог планов эпиков вписан руками; окна одобрения никто не считает.
- **This task reaches:** исполнитель идёт по тексту действия `задача-взята` и не получает отказа окна; хук фактов
  сверен с описанием набором; команда счёта считает окна и серии `plan-drift-stop` за период по записям всех
  копий дерева; план эпика называет выпуск после слияния, место числа A и дату замера G.
- **Sign:** шаги плана совпали по `step N.M`; наборы `plan-window-count`, `plan-proof`, `flow-language-sync`,
  `turn-exit-guard-night` — 0 провалов; `pnpm run agent-kit:check` зелёный. Видит исполнитель.
- **Milestone G of the epic:** за 7 дней после выпуска не больше одного окна одобрения на задачу и ни одной
  серии больше трёх отказов `plan-drift-stop` — задача даёт команду, которой G считается, и снимает отказ окна,
  который получала каждая задача.
- **Metric:** число A — окна на задачу за 7 дней до дня счёта — считает команда этой задачи, итог в ходе работы;
  после выпуска та же команда даёт G.

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | `projects/agent-kit/assets/checks/plan-window-count.mjs:countWindows` — новый модуль: окна по ключу, окна эпика, окна о новом тексте, серии `plan-drift-stop` за период; раскладывается синхронизацией пакета в каталог проверок дерева. `projects/agent-kit/assets/checks/plan-epic.mjs:plansDirOf` — новая функция: `plansDir` из `.claude/rt-kit/checks.json` дерева `root`, без него `docs/plans`; `projects/agent-kit/assets/checks/plan-epic.mjs:epicPlanOf` вызовы не меняются — по умолчанию берёт `plansDirOf(root)`. `projects/agent-kit/assets/checks/task-flow-script.mjs:GUARD_SETTINGS` — `RT_FLOW_PLANS_DIR`, затем `plansDirOf` дерева, где запущен движок. `projects/agent-kit/assets/task-flow/source/records.mjs:treeRecords` — новая функция: записи всех каталогов дерева в доме записей, удалённых копий тоже — по префиксу кодированного пути главной копии. `projects/agent-kit/assets/task-flow/measure/epic-of.mjs:planOf` читает `plansDir` из `.claude/rt-kit/checks.json` дерева замера. `projects/agent-kit/assets/task-flow/flow.js` — действие состояния `taken`; в `projects/agent-kit/assets/checks/flow-plan.mjs` правятся только комментарии |
| Dependencies | `plan-window-count.mjs` импортирует `record-count.mjs:refusals` и `plan-proof.mjs:planWindow`, записи сессий берёт у `task-flow/source/records.mjs:treeRecords` через разрешение пути в двух раскладках, как `flow-step.mjs`; его не импортирует никто. `task-flow-script.mjs` импортирует `plan-epic.mjs:plansDirOf`; `plan-epic.mjs` читает настройку файлом в `root`, без загрузчика настроек: тот читает дерево своего файла, не `root`; `epic-of.mjs` читает настройку через дерево замера, без импорта |
| Coupling | `projects/agent-kit/assets/checks/plan-window-count.mjs` исходящие 0 → 2; `projects/agent-kit/assets/checks/plan-epic.mjs` исходящие 0 → 0; `projects/agent-kit/assets/checks/task-flow-script.mjs` исходящие 15 → 16; `projects/agent-kit/assets/task-flow/source/records.mjs` исходящие 3 → 3; `projects/agent-kit/assets/task-flow/measure/epic-of.mjs` исходящие 1 → 1; `projects/agent-kit/assets/checks/flow-plan.mjs` исходящие 10 → 10; `projects/agent-kit/assets/task-flow/flow.js` исходящие 0 → 0; `tools/review-path.mjs` исходящие 2 → 2; циклов нет; импортов мимо входа нет |
| Patterns | паттерна нет: команда читает записи и печатает таблицу, одна функция подсчёта без ветвления по видам |
| Terms | «окно одобрения», «запись сессии», «отметка», «план эпика» — из глоссария; новых слов нет |
| Input | записи сессий копий дерева, живых и удалённых: ответ «Одобряю план RT-7» на окно «Одобряете план RT-7?» — окно задачи; ответ о ключе эпика — строка эпика; второе окно того же ключа о другом тексте плана — окно о новом тексте; отказанный вызов окна — не окно; отказы `plan-drift-stop` подряд — серия; запись вне `--since`/`--until` — не считается. SC-AK-2426–SC-AK-2432, `projects/agent-kit/tests/plan-window-count.test.sh`; каталог планов эпиков из настройки — SC-AK-2433, SC-AK-2434, `projects/agent-kit/tests/plan-proof.test.sh`; ручная копия действий хука сверена с описанием — SC-AK-2435, `projects/agent-kit/tests/flow-language-sync.test.sh` |
| Bounds | порядок проверок плана в коде не меняется — меняются тексты; вывод `review-path --roles` не меняется (его читает `plan-red`); `RT_FLOW_PLANS_DIR` остаётся и стоит первой, обвязка `plan-proof` её снимает; выпуск пакета — после слияния эпика в главную, вне этой задачи; разложенные тексты правятся в пакете, затем `pnpm run agent-kit:sync` |
| Priority | простота важнее скорости: команда читает записи один раз и печатает таблицу; текст — по одной фразе на место |
| Budget | `projects/agent-kit/assets/checks/plan-window-count.mjs` до 180; `projects/agent-kit/tests/plan-window-count.test.sh` до 200; `projects/agent-kit/assets/checks/flow-plan.mjs` до 495; `projects/agent-kit/assets/checks/plan-epic.mjs` до 70; `projects/agent-kit/assets/task-flow/source/records.mjs` до 175; `projects/agent-kit/tests/plan-proof.test.sh` до 495; `projects/agent-kit/tests/flow-language-sync.test.sh` до 180; новых файлов кода: 1; новых зависимостей: 0 |

## Task footprint

| What | Where |
| --- | --- |
| Code (новый) | `projects/agent-kit/assets/checks/plan-window-count.mjs` |
| Tests (новый) | `projects/agent-kit/tests/plan-window-count.test.sh` |
| Spec (новый) | `docs/specs/agent-kit/turn-guards/plan-read/window-count/spec.md` |
| Spec (новый) | `docs/specs/agent-kit/turn-guards/plan-read/window-count/scenarios.md` |
| Spec (новый) | `docs/specs/agent-kit/turn-guards/plan-read/window-count/implementation.md` |
| Spec (правится) | `docs/specs/agent-kit/turn-guards/plan-read/answer/scenarios.md` |
| Spec (правится) | `docs/specs/agent-kit/turn-guards/flow-script/spec.md` |
| Spec (правится) | `docs/specs/agent-kit/turn-guards/flow-script/scenarios.md` |
| Code (правится) | `projects/agent-kit/assets/checks/flow-plan.mjs` |
| Code (правится) | `projects/agent-kit/assets/checks/plan-epic.mjs` |
| Code (правится) | `projects/agent-kit/assets/checks/task-flow-script.mjs` |
| Code (правится) | `projects/agent-kit/assets/task-flow/measure/epic-of.mjs` |
| Code (правится) | `projects/agent-kit/assets/task-flow/flow.js` |
| Code (правится) | `projects/agent-kit/assets/task-flow/source/records.mjs` |
| Tests (правится) | `projects/agent-kit/tests/plan-proof.test.sh` |
| Tests (правится) | `projects/agent-kit/tests/plan-proof-lib.sh` |
| Tests (правится) | `projects/agent-kit/tests/flow-language-sync.test.sh` |
| Tests (правится) | `projects/agent-kit/tests/turn-exit-guard-night.test.sh` |
| Rules (правится) | `projects/agent-kit/assets/hooks/facts-flow.sh` |
| Rules (правится) | `projects/agent-kit/assets/pitfalls/task-flow-plan.md` |
| Rules (правится) | `projects/agent-kit/assets/pitfalls/task-flow-start.md` |
| Rules (правится) | `projects/agent-kit/assets/patterns/epic-flow-declare.md` |
| Rules (правится) | `projects/agent-kit/assets/pitfalls/spec-driven.md` |
| Rules (правится) | `.claude/skills/task-delivery-loop/SKILL.md` |
| Rules (правится) | `.claude/skills/task-delivery-loop/pitfalls.md` |
| Code (правится) | `tools/review-path.mjs` |
| Config (правится) | `tools/doc-paths-allowlist.json` |
| Docs (правится) | `docs/plans/plan-approval-finish.md` |

`flow.md`, правило `task-flow` и карту хода пишет `flow-sync` из `flow.js`; разложенные копии правил и проверок
пакета пишет `pnpm run agent-kit:sync`.

## What counts as done

- Все шаги совпали по `step N.M`; наборы `plan-window-count`, `plan-proof`, `flow-language-sync`,
  `turn-exit-guard-night` — 0 провалов.
- `pnpm run agent-kit:check` проходит, `node tools/check-specs.mjs`, `node tools/check-doc-paths.mjs` и
  `node tools/check-file-size.mjs` — код 0.
- Число A посчитано командой и записано в ход работы.
- План эпика с правкой одобрен новым окном.

## Stages

### 1. Команда счёта окон

- **Steps:**
    1. Команда считает ответы на окно по ключу задачи
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/plan-window-count.test.sh 2>&1 | grep -cE 'ok +.*SC-AK-2426'` → >= 1
    2. Окна плана эпика идут отдельной строкой
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/plan-window-count.test.sh 2>&1 | grep -cE 'ok +.*SC-AK-2427'` → >= 1
    3. Окно о новом тексте плана считается отдельно
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/plan-window-count.test.sh 2>&1 | grep -cE 'ok +.*SC-AK-2428'` → >= 1
    4. Отказанный вызов окна окном не считается
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/plan-window-count.test.sh 2>&1 | grep -cE 'ok +.*SC-AK-2429'` → >= 1
    5. Команда называет самую длинную серию отказов plan-drift-stop
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/plan-window-count.test.sh 2>&1 | grep -cE 'ok +.*SC-AK-2430'` → >= 1
    6. Команда считает только записи периода
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/plan-window-count.test.sh 2>&1 | grep -cE 'ok +.*SC-AK-2431'` → >= 1
    7. Команда читает записи удалённой копии дерева
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/plan-window-count.test.sh 2>&1 | grep -cE 'ok +.*SC-AK-2432'` → >= 1
    8. Подспек счёта окон держит свои сценарии
       Check: `set -o pipefail; cat docs/specs/agent-kit/turn-guards/plan-read/window-count/scenarios.md | grep -cE '^### SC-AK-24(2[6-9]|3[0-2]) '` → >= 7
    9. Исключение пути команды счёта снято
       Check: `jq '.paths | has("tools/plan-window-count.mjs")' tools/doc-paths-allowlist.json` → `false`
- **Readiness sign:** набор `plan-window-count` — 0 провалов.
- **Verified by:** `bash projects/agent-kit/tests/plan-window-count.test.sh` — 0 провалов.

### 2. Порядок этапа плана в текстах

- **Steps:**
    1. Действие состояния задача-взята называет роли, plan-red и окно
       Check: `grep -c 'the roles read it, then plan-red and the window' projects/agent-kit/assets/task-flow/flow.js` → >= 1
    2. Хук фактов сверен с описанием по каждому состоянию
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/flow-language-sync.test.sh 2>&1 | grep -cE 'ok +.*SC-AK-2435'` → >= 1
    3. Прежний порядок ушёл из пакета
       Check: `set -o pipefail; { grep -rl 'once the owner approves it' projects/agent-kit/assets projects/agent-kit/tests || true; } | wc -l` → = 0
    4. Холодная часть старта называет роли и окно до первого этапа
       Check: `grep -c 'the roles read it, then plan-red and the window' projects/agent-kit/assets/pitfalls/task-flow-start.md` → >= 1
    5. Образец эпика называет окно плана эпика
       Check: `grep -c 'plan-window' projects/agent-kit/assets/patterns/epic-flow-declare.md` → >= 1
    6. Лёгкий путь назван с чтением qa-engineer
       Check: `grep -c 'read by `qa-engineer` alone' .claude/skills/task-delivery-loop/SKILL.md` → >= 1
    7. Команда пути называет роли сверх qa-engineer
       Check: `grep -c 'beside qa-engineer' tools/review-path.mjs` → >= 1
    8. Холодная часть плана не засчитывает ответ о прежнем тексте
       Check: `grep -c 'answer about the former text' projects/agent-kit/assets/pitfalls/task-flow-plan.md` → >= 1
    9. Комментарии отметки не называют ответ текстом
       Check: `grep -c 'typed' projects/agent-kit/assets/checks/flow-plan.mjs || true` → = 0
    10. Живая проверка правки текстов называет быстрые проверки набора
       Check: `grep -c 'A change of texts is checked live' .claude/skills/task-delivery-loop/SKILL.md` → >= 1
    11. Пояснение привязки называет только то, что держит код якоря
       Check: `grep -c 'names only the branches the anchor' projects/agent-kit/assets/pitfalls/spec-driven.md` → >= 1
    12. Спек скрипта движка называет порядок действия задача-взята
       Check: `grep -c 'the roles read it, then plan-red and the window' docs/specs/agent-kit/turn-guards/flow-script/spec.md` → >= 1
- **Readiness sign:** `pnpm run agent-kit:check` проходит, наборы `flow-language-sync` и `turn-exit-guard-night` —
  0 провалов.
- **Verified by:** `pnpm run agent-kit:check` — код 0.

### 3. Каталог планов эпиков из настройки и план эпика

- **Steps:**
    1. Отметка плана эпика находит план в каталоге из настройки дерева
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/plan-proof.test.sh 2>&1 | grep -cE 'ok +.*SC-AK-2433'` → >= 1
    2. Замер эпика находит план в каталоге из настройки дерева
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/plan-proof.test.sh 2>&1 | grep -cE 'ok +.*SC-AK-2434'` → >= 1
    3. План эпика называет выпуск после слияния эпика в главную
       Check: `grep -c 'после слияния эпика в главную' docs/plans/plan-approval-finish.md` → >= 1
    4. План эпика называет дату замера G и место числа A
       Check: `grep -c 'день выпуска + 7 дней' docs/plans/plan-approval-finish.md` → >= 1
- **Readiness sign:** набор `plan-proof` — 0 провалов.
- **Verified by:** `bash projects/agent-kit/tests/plan-proof.test.sh` — 0 провалов.
