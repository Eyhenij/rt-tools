# План

**Task:** RT-4028 · **Branch:** RT-4028-rules-traps
**Описание фичи:** не нужно — правка текстов правил и одного отказа кода, каждое место названо в карточке #4028
**Behaviour:** changes
**Причина:** тексты правил об этапе плана и отправки молчат о требованиях, которые проверки уже исполняют, или
велят обратное им; исполнитель узнаёт требование из отказа, и каждый отказ стоит хода — карточка #4028.

## Points

- **A:** за RT-3961, RT-3995 и RT-4026 исполнитель потерял ход на одиннадцати ловушках этапа плана и отправки:
  отказы записи архива по одному, флаги PR в одной команде, план к ролям без `plan-check`, чтение роли без
  строки `Cause:`, `goal-critic` читает план вместо разбора, пайп без `pipefail`, папка от `--slug` в чужой
  копии, набор без `PLAN-DIFF` и `Cause removed:`, движок главной копии, живая проверка без наборов пакета.
- **This task reaches:** каждое место карточки #4028 названо в тексте правила, где исполнитель его читает
  до шага; отказ записи архива называет все недостающие пункты одним разом.
- **Sign:** шаги плана — по одной проверке на место; `pnpm run agent-kit:check` зелёный. Видит исполнитель.
- **Milestone G of the epic:** к G — не больше одного окна одобрения на задачу и ни одной серии больше трёх
  отказов `plan-drift-stop` — задача добавляет правила, без которых план уходит ролям с ошибкой формы и
  перечитывается.
- **Metric:** отказов записи архива на одну задачу 4 → 1 (RT-3995: четыре повтора `task:archive`); чтений плана
  ролями сверх одного из-за ошибки формы — 4 в RT-3995 → 0; база — записи RT-3961, RT-3995, RT-4026.

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | `tools/archive-record-text.mjs:recordOf` вызовы не меняются — собирает все недостающие пункты (решения хода работы, «Цена», «Отменено», «Чем подтверждено», «Оставшийся шаг») и бросает один `Refused` со всеми; остальное — тексты правил |
| Dependencies | новых импортов нет |
| Coupling | `tools/archive-record-text.mjs` outgoing 0 → 0; циклов нет; импортов мимо входа нет |
| Patterns | паттерна нет: список недостающих вместо раннего выхода |
| Terms | «запись архива», «разбор», «ход работы», «набор перед отправкой» — из глоссария; новых слов нет |
| Input | тело PR и ход работы без нескольких пунктов сразу — один отказ называет все; без одного — отказ называет его; полные — запись пишется. Номера нет: набор дерева `tools/tests/archive-record.test.sh` держит случаи по названию, без номеров сценариев |
| Bounds | текст отказа по каждому пункту не меняется, меняется только их число в одном отказе; разложенные тексты правятся в пакете, затем `pnpm run agent-kit:sync`; правила дерева — в дереве; отпечаток плана эпика не меняется |
| Priority | простота важнее скорости: тексты коротко, по одной фразе на ловушку; файлы у предела длины не растут сверх него |
| Budget | `tools/archive-record-text.mjs` до 260; `tools/tests/archive-record-refusals.sh` до 200; `.claude/skills/task-delivery-loop-run/SKILL.md` до 330; новых файлов кода: 0; новых зависимостей: 0 |

## Task footprint

| What | Where |
| --- | --- |
| Code (правится) | `tools/archive-record-text.mjs` |
| Tests (правится) | `tools/tests/archive-record-refusals.sh` |
| Rules (правится) | `projects/agent-kit/assets/pitfalls/git-workflow-pr-body.github.md` |
| Rules (правится) | `projects/agent-kit/assets/rules/task-flow-plan.md` |
| Rules (правится) | `projects/agent-kit/assets/agents/product-strategist.md` |
| Rules (правится) | `projects/agent-kit/assets/pitfalls/task-flow-plan.md` |
| Rules (правится) | `projects/agent-kit/assets/pitfalls/git-workflow-commit.github.md` |
| Rules (правится) | `.claude/skills/task-delivery-loop/SKILL.md` |
| Rules (правится) | `.claude/skills/task-delivery-loop/implementation.md` |
| Rules (правится) | `.claude/skills/task-delivery-loop-run/SKILL.md` |
| Rules (правится) | `.claude/skills/agent-kit-source/pitfalls.md` |
| Config (правится) | `tools/doc-paths-allowlist.json` |

Разложенные копии правил пакета пишет `pnpm run agent-kit:sync`.

## What counts as done

- Все шаги совпали по `step N.M`; набор `tools/tests/archive-record.test.sh` — 0 провалов.
- `pnpm run agent-kit:check` проходит, `node tools/check-specs.mjs` — код 0.

## Stages

### 1. Отказ записи архива называет все недостающие пункты

- **Steps:**
    1. Отказ записи архива называет все недостающие пункты одним разом
       Check: `set -o pipefail; VERBOSE=1 bash tools/tests/archive-record.test.sh 2>&1 | grep -cE 'ok +all the missing items in one refusal'` → >= 1
- **Readiness sign:** случай набора зелёный.
- **Verified by:** `set -o pipefail; VERBOSE=1 bash tools/tests/archive-record.test.sh 2>&1 | grep -cE 'ok +all the missing items in one refusal'` — число не меньше 1.

### 2. Тексты пакета

- **Steps:**
    1. Образец тела PR ставит рецензента и метки отдельными вызовами
       Check: `grep -q -- '--reviewer' projects/agent-kit/assets/pitfalls/git-workflow-pr-body.github.md` → exit 1
    2. Правило плана называет pipefail в проверке шага
       Check: `grep -c 'set -o pipefail' projects/agent-kit/assets/rules/task-flow-plan.md` → >= 1
    3. Роль стратега знает, когда засчитано её чтение
       Check: `grep -c 'same answer' projects/agent-kit/assets/agents/product-strategist.md` → >= 1
    4. Холодная часть плана велит plan-check и plan-claims до ролей
       Check: `grep -c 'plan-claims' projects/agent-kit/assets/pitfalls/task-flow-plan.md` → >= 1
    5. Холодная часть коммита называет папку от slug в копии другой ветки
       Check: `grep -c 'copy of another branch' projects/agent-kit/assets/pitfalls/git-workflow-commit.github.md` → >= 1
- **Readiness sign:** `pnpm run agent-kit:check` проходит.
- **Verified by:** `grep -c 'set -o pipefail' projects/agent-kit/assets/rules/task-flow-plan.md` — число не меньше 1.

### 3. Тексты дерева

- **Steps:**
    1. Правило цикла называет PLAN-DIFF и Cause removed у набора
       Check: `grep -c 'Cause removed' .claude/skills/task-delivery-loop/SKILL.md` → >= 1
    2. Компаньон цикла привязывает статью причины к проверке
       Check: `grep -c 'diffProofFault' .claude/skills/task-delivery-loop/implementation.md` → >= 1
    3. Образец цикла даёт goal-critic разбор
       Check: `grep -c 'goal-critic` the grill' .claude/skills/task-delivery-loop-run/SKILL.md` → >= 1
    4. Образец цикла ставит флаги PR отдельными вызовами
       Check: `grep -q -- '--reviewer Eyhenij' .claude/skills/task-delivery-loop-run/SKILL.md` → exit 1
    5. Образец цикла гоняет наборы пакета в живой проверке
       Check: `grep -c 'projects/agent-kit/tests' .claude/skills/task-delivery-loop-run/SKILL.md` → >= 1
    6. Правка пакета называет движок копии старта сессии
       Check: `grep -c 'copy the session started in' .claude/skills/agent-kit-source/pitfalls.md` → >= 1
    7. Путь команды счёта окон стоит в исключениях путей
       Check: `grep -c 'plan-window-count' tools/doc-paths-allowlist.json` → >= 1
- **Readiness sign:** `node tools/check-doc-paths.mjs` и `pnpm run agent-kit:check` проходят.
- **Verified by:** `grep -c 'plan-window-count' tools/doc-paths-allowlist.json` — число не меньше 1.
