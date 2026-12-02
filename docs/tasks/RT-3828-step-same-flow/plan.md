# Plan

**Task:** RT-3828 · **Branch:** RT-3828-step-same-flow
**Spec:** `docs/specs/agent-kit/turn-guards/flow-script/step-mark/spec.md`
**Behaviour:** changes

## Points

- **A:** перемер угадывает запись хода, которую видела проверка шага: берёт версию до коммита с отметкой. Если строка,
  которую читает проверка, вошла одним коммитом с отметкой или отметка ещё не закоммичена, шаг зелёный в работе и
  красный перед PR; исполнитель узнаёт это после разбора папки, и работа возвращается назад.
- **This task reaches:** отметка шага хранит запись хода, которую видела его проверка, и `step N.M`, `step N`,
  `step --done` и перемер перед PR показывают проверке её. Запись хода в рабочей копии после замера та же, и после
  обрыва замера тоже.
- **Sign:** `bash projects/agent-kit/tests/task-flow-script-recheck.test.sh` даёт ноль провалов, и в нём сценарии
  SC-AK-2080 и SC-AK-2081: шаг, чья строка вошла одним коммитом с отметкой или не закоммичена, совпадает и на стоящей
  папке, и после разбора, отмеченный и `step N.M`, и `step N`; запись хода после замера и после убитого замера та же.
  `pnpm run -s agent-kit:check` зелёный.
- **Milestone G of the epic:** задачи эпика RT-3756 выпущены новой версией пакета, у записей приёмника стоит
  «выпущено». Эта задача — последняя в эпике; PR эпика, выпуск и отметки идут строкой 6 плана эпика, её добавляет эта
  задача.
- **Metric:** нет: снимается расхождение двух замеров, число возвратов после разбора считает следующий разбор.

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | `projects/agent-kit/assets/checks/flow-step.mjs:prepareStep` — снимает запись хода, которую прочтёт проверка: на стоящей папке рабочую копию, на разобранной — запись `seen` отметки шага, без неё версию до коммита отметки. `projects/agent-kit/assets/checks/flow-step.mjs:settleStep` — совпавшая отметка хранит этот текст полем `seen`; перемер не пишет `[x]` в запись хода. Новый `projects/agent-kit/assets/checks/flow-rerun.mjs:runStepCommand` и `projects/agent-kit/assets/checks/flow-rerun.mjs:runBeforePull` — перенесены из `flow-step.mjs`, который стоит у предела длины; перемер кладёт каждому шагу `seen` с заменами проверок из последней записи (`withReplacements`), без `seen` — как прежде: на стоящей папке рабочую копию, на разобранной версию до коммита отметки. `step --done` идёт в `runBeforePull` на любой папке. `projects/agent-kit/assets/task-flow/source/git.mjs:rewritePutBack` — на стоящей папке перед первой подменой кладёт исходный текст в запись прогона полем `saved`; `projects/agent-kit/assets/task-flow/source/git.mjs:cleanBroken` возвращает его после обрыва, только если файл равен тексту, который записал прогон, иначе оставляет запись с отказом без совета удалить папку; папку стоящей задачи не удаляет. `projects/agent-kit/assets/checks/flow-stage.mjs:runStage` отказывает, пока живой прогон держит запись хода. При обычном конце прогона и перед группой без `seen` запись хода возвращается из `saved` до подсчёта изменённых файлов, по тому же правилу: файл равен тексту прогона или самому `saved` — вернуть и снять запись; файл правили во время прогона — правку не трогать, `saved` положить копией в каталог git и назвать её в отказе. Отказы `restoreFolder` и `task-flow-script.mjs` для стоящей папки не советуют её удалять. Несовпадение не стирает `seen`: отметка остаётся с `matched: false` и прежним `seen`. Шаг, совпавший на запасном пути, `seen` не получает. Перед PR `seen` берётся из отметки как есть: сессия правит запись хода и после шага, и сверка с историей отвергла бы честную отметку; отметки пишет только движок, каталог отметок охраняет проверка хода работы, и шапка `projects/agent-kit/assets/hooks/git-guard-delivery-rerun.sh` называет это. `saved` кладётся перед каждой подменой, когда его ещё нет. Первый проход перемера тоже подчинён бюджету: группа, которая не помещается, получает строку «не измерен: бюджет вышел» с ходом `step N.M`, прогон красный. |
| Dependencies | `flow-rerun.mjs` импортирует `flow-step.mjs`; `flow-step.mjs` не импортирует `flow-rerun.mjs`. `task-flow-script.mjs` берёт `runStepCommand` из `flow-rerun.mjs`. Текст `seen` лежит в отметке, в общем каталоге git: сборка мусора git его не убирает. |
| Coupling | `projects/agent-kit/assets/checks/flow-step.mjs` incoming 5 → 5, outgoing 1 → 1; `projects/agent-kit/assets/checks/flow-rerun.mjs` incoming 0 → 1, outgoing 0 → 2; cycles none |
| Patterns | Memento — `projects/agent-kit/assets/checks/flow-step.mjs:settleStep`; проверка читает запись хода, и перемер должен вернуть ей то же состояние; отвергнуто: угадывать состояние по коммиту отметки. |
| Terms | Новых слов нет: «перемер перед PR», «запись хода», «отметка шага» уже в описании отметки шага. |
| Input | Строка и отметка одним коммитом, отмечено `step N.M` и `step N` — `step --done` на стоящей папке и перемер после разбора совпадают; строка и отметка не закоммичены — совпадают, после коммита и разбора тоже; замер убит посреди — следующий старт возвращает запись хода; запись правили после обрыва — не возвращается, отказ без совета удалить папку; `step N` при живом прогоне — отказ; отметка без `seen` — как прежде; обычный конец перемера на чистой записи хода — `git status` чист, код 0; несовпадение — `seen` остаётся; отметка, затем правка «Decisions» и один коммит — перемер перед PR совпадает; первый проход сверх бюджета — шаг «не измерен». SC-AK-2080, SC-AK-2081, `projects/agent-kit/tests/task-flow-script-recheck.test.sh`. |
| Bounds | Бюджет повтора и предел шага не меняются. Перемер перед PR по-прежнему запускает каждую проверку заново; от отметки он берёт только запись хода, которую видела проверка. Отметки без `seen` читаются. |
| Priority | Надёжность важнее скорости: проверка видит ровно то, что видела при отметке. Цена: шаги, отмеченные поодиночке, на перемере идут разными группами, то есть по очереди, и `step --done` дольше; время до и после пишется в ход работы. |
| Budget | `projects/agent-kit/assets/checks/flow-step.mjs` up to 430 строк; `projects/agent-kit/assets/checks/flow-rerun.mjs` up to 210; `projects/agent-kit/assets/task-flow/source/git.mjs` plus 30; `projects/agent-kit/assets/checks/flow-stage.mjs` plus 3; `projects/agent-kit/assets/checks/task-flow-script.mjs` plus 2; новых файлов кода: 1; новых файлов проверок: 0; новых зависимостей: 0. |

## Task footprint

| What | Where |
| --- | --- |
| Specs (правится) | `docs/specs/agent-kit/turn-guards/flow-script/step-mark/` |
| Code (правится) | `projects/agent-kit/assets/checks/flow-step.mjs`, `projects/agent-kit/assets/checks/flow-rerun.mjs`, `projects/agent-kit/assets/checks/flow-stage.mjs`, `projects/agent-kit/assets/checks/task-flow-script.mjs`, `projects/agent-kit/assets/task-flow/source/git.mjs` |
| Hooks (правится) | `projects/agent-kit/assets/hooks/git-guard-delivery-rerun.sh` |
| Tests (правится) | `projects/agent-kit/tests/task-flow-script-recheck.test.sh` |
| Release note (правится) | `projects/agent-kit/CHANGELOG.md` |
| Laid-out copies (правится) | `tools/` |
| Epic plan (правится) | `docs/plans/intake-merge-engine.md` |

## What counts as done

- Проверка шага на перемере видит ту запись хода, которую видела при отметке, на стоящей и на разобранной папке.
- Запись хода в рабочей копии после замера та же, и после обрыва замера её возвращает следующий старт движка.
- Отметка без сохранённой записи меряется, как прежде.
- План эпика несёт строку PR эпика, выпуска и отметок «выпущено».

## Stages

### 1. Описание

- **Steps:**
    1. Записать сценарии замера по сохранённой записи хода
       Check: `grep -cE '^### SC-AK-208[01] ' docs/specs/agent-kit/turn-guards/flow-script/step-mark/scenarios.md` → = 2
    2. Записать правило в описание и привязку
       Check: `grep -c 'the progress its check saw' docs/specs/agent-kit/turn-guards/flow-script/step-mark/spec.md` → >= 1
- **Readiness sign:** описание называет запись хода в отметке и её возврат после обрыва.
- **Verified by:** `grep -cE '^### SC-AK-208[01] ' docs/specs/agent-kit/turn-guards/flow-script/step-mark/scenarios.md` — два сценария.

### 2. Движок и набор

- **Steps:**
    1. Перенести команду шага и перемер в свой модуль
       Check: `grep -c 'export async function runBeforePull' projects/agent-kit/assets/checks/flow-rerun.mjs` → = 1
    2. Отметка хранит запись хода, все команды шага меряют на ней
       Check: `set -o pipefail; grep -q 'SC-AK-2080' projects/agent-kit/tests/task-flow-script-recheck.test.sh && bash projects/agent-kit/tests/task-flow-script-recheck.test.sh | tail -1` → /, 0 провалов/
    3. Запись хода стоящей папки возвращается после обрыва
       Check: `set -o pipefail; grep -q 'SC-AK-2081' projects/agent-kit/tests/task-flow-script-recheck.test.sh && bash projects/agent-kit/tests/task-flow-script-recheck.test.sh | tail -1` → /, 0 провалов/
- **Readiness sign:** одна дорога замера по сохранённой записи хода, набор гоняет оба сценария.
- **Verified by:** `bash projects/agent-kit/tests/task-flow-script-recheck.test.sh` — провалов нет.

### 3. Журнал, план эпика и раскладка

- **Steps:**
    1. Заметка в журнале пакета
       Check: `set -o pipefail; awk '/^## \[Unreleased\]/{f=1;next} /^## \[/{f=0} f' projects/agent-kit/CHANGELOG.md | grep -c 'step --done'` → >= 1
    2. Строка выпуска в плане эпика
       Check: `grep -c '^| 6 ' docs/plans/intake-merge-engine.md` → = 1
    3. Разложить пакет и сверить копии, адреса и длину файлов
       Check: `test -f tools/flow-rerun.mjs && pnpm run -s agent-kit:check >/dev/null && node tools/check-doc-paths.mjs >/dev/null && node tools/check-specs.mjs >/dev/null && node tools/check-file-size.mjs >/dev/null` → exit 0
- **Readiness sign:** описание, журнал, план эпика, раскладка и адреса сходятся.
- **Verified by:** `pnpm run -s agent-kit:check` — код 0.

## What this work does not do

- Не меняет бюджет повтора и предел шага.
- Не переносит старые отметки: отметка без сохранённой записи меряется по-старому.
