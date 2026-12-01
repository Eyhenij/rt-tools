# Plan

**Task:** RT-3807 · **Branch:** RT-3807-night-list-place
**Spec:** `docs/specs/agent-kit/turn-entry/spec.md`
**Behaviour:** changes

## Points

- **A:** список ночи и записки веток лежат в `.claude/handoff`. Среда защищает `.claude`: запись туда открывает
  окно разрешения и там, где прочие правки в проекте проходят без вопроса. Ночью нажать некому.
- **This task reaches:** у дерева без своего каталога список и записки пишутся в `.rt-handoff` в корне проекта.
  Папка сама исключает себя из истории. Прежние файлы читаются, пока в новой папке нет такого же.
- **Sign:** во временном репозитории вход в заход, хук передачи и команда ночи кладут файлы в `.rt-handoff`, а
  `git status` о них молчит. Окна нет в режимах, где среда пропускает правки в рабочей папке. В режиме, где она
  спрашивает о любой правке, окно остаётся и на новой папке. Само окно проверка задачи вызвать не может: его
  проверяет владелец после выпуска.
- **Milestone G of the epic:** задачи эпика RT-3756 выпущены новой версией пакета.
- **Metric:** нет: чинится окно разрешения на записи ночного списка и записок.

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | `projects/agent-kit/assets/task-flow/source/night.mjs:newest` — берёт новейший список из каталога профиля, а у каталога по умолчанию — из старого, пока в новом нет ни одного списка. `projects/agent-kit/assets/hooks/turn-entry-load.sh:handoff` — при запуске заводит каталог по умолчанию с файлом исключения, так что запись рукой попадает в уже скрытую папку; записку ветки читает из нового, а нет её там — из старого, и называет настоящий путь. `projects/agent-kit/assets/hooks/handoff-write.sh:target` — пишет в каталог по умолчанию и кладёт файл исключения, когда его нет. `projects/agent-kit/assets/checks/action-of.mjs:actionsOf` — запись в новую папку считает записью передачи. `projects/agent-kit/assets/hooks/skill-gate-layers.sh:rt_layer_add` — слой текстов не судит новую папку, как не судит `.claude`. Судья конца хода в `projects/agent-kit/assets/hooks/turn-judge.md` называет тот же порядок: новое место, а старое, пока в новом нет списка. |
| Dependencies | Хуки берут каталог из профиля дерева и отдают его движку переменной `RT_HANDOFF_DIR`, как сейчас. Пустая переменная и значение по умолчанию значат одно. Новых импортов нет, движок профиль не читает. |
| Coupling | `projects/agent-kit/assets/task-flow/source/night.mjs` исходящие 0 → 0; `projects/agent-kit/assets/checks/action-of.mjs` исходящие 1 → 1 |
| Patterns | паттерна нет: правило «сначала новое место, потом старое» занимает по несколько строк у каждого читателя, а общий помощник потребовал бы вызова узла из оболочки и текста судьи. |
| Terms | Новых слов нет: «каталог передач» и «список к утру» уже названы в описаниях пакета. |
| Input | Из профиля: каталог не назван — `.rt-handoff` с чтением старого; назван свой — читается и пишется только он, и ничего в нём не заводится. С диска: список только в старом, в новом лишь записка и файл исключения; записка только в старом, в новом записка другой ветки; файлы в обоих; живой список в старом перед командой ночи; список, записанный рукой после запуска. SC-AK-2060, `projects/agent-kit/tests/handoff-write.test.sh`. SC-AK-2061, `projects/agent-kit/tests/turn-entry-load.test.sh`. SC-AK-2063, `projects/agent-kit/tests/night-ask-guard.test.sh`. SC-AK-2065, `projects/agent-kit/tests/turn-exit-guard-night.test.sh`. SC-AK-2066, `projects/agent-kit/tests/window-fill-guard.test.sh`. SC-AK-2067, `projects/agent-kit/tests/exam-guard.test.sh`. SC-AK-2072, `projects/agent-kit/tests/skill-gate.test.sh`. |
| Bounds | Имя переменной `RT_HANDOFF_DIR`, имена файлов и поведение дерева со своим каталогом не меняются. Старые файлы не удаляются и не переименовываются. Настройки разрешений среды пакет не трогает. Отказы хуков остаются прежними. |
| Priority | Не потерять ночь и записку при обновлении важнее краткости: старое место читается по каждому файлу отдельно. |
| Budget | `projects/agent-kit/assets/task-flow/source/night.mjs` до 45 строк, `projects/agent-kit/assets/hooks/turn-entry-load.sh` до 118, `projects/agent-kit/assets/hooks/handoff-write.sh` до 195, `projects/agent-kit/assets/checks/action-of.mjs` до 154, `projects/agent-kit/assets/hooks/skill-gate-layers.sh` до 208; новых файлов кода: 0; новых зависимостей: 0. |

## Task footprint

| What | Where |
| --- | --- |
| Specs (правится) | `docs/specs/agent-kit/turn-entry/`, `docs/specs/agent-kit/turn-guards/flow-script/exit/spec.md` |
| Laws | `docs/constitution/work-conduct.md`, `docs/constitution/autonomous-work.md` |
| Rules | `.claude/skills/agent-kit-source/` |
| Rule companions (правится) | `.claude/skills/autonomous-work/implementation.md`, `.claude/skills/turn-entry/implementation.md` |
| Code (правится) | `projects/agent-kit/assets/task-flow/source/night.mjs`, `projects/agent-kit/assets/checks/action-of.mjs`, `projects/agent-kit/assets/hooks/`, `projects/agent-kit/assets/defaults/`, `projects/agent-kit/assets/commands/night.md`, `projects/agent-kit/assets/commands/next-session.md`, `projects/agent-kit/assets/patterns/turn-entry-map.md` |
| Tests (правится) | `projects/agent-kit/tests/`, `tools/tests/kit-approval-guard.test.sh` |
| Release note (правится) | `projects/agent-kit/CHANGELOG.md` |
| Laid-out copies (правится) | `tools/task-flow/source/night.mjs`, `tools/action-of.mjs`, `.claude/commands/`, `.claude/hooks/`, `.claude/rt-kit/defaults/`, `.claude/skills/turn-entry-map/` |
| Tree files (правится) | `.claude/rt-kit/gate-map.sh`, `tools/doc-paths-allowlist.json` |
| Epic plan (правится) | `docs/plans/intake-merge-engine.md` |

## What counts as done

- У дерева без своего каталога записка ветки и список ночи пишутся в `.rt-handoff`, и `git status` их не видит,
  кто бы их ни записал: хук, команда или сама сессия после запуска.
- Записка и список, лежащие только в `.claude/handoff`, читаются, даже когда в новой папке есть другие файлы.
- Команда ночи продолжает живой старый список в новой папке с теми же строками, и без новых слов тоже.
- Дерево со своим каталогом читает и пишет только его и не получает новых файлов.
- Журнал пакета называет новое место, режимы, где окна нет, что обновляться надо днём и что дерево с
  форматированием всего проекта добавляет `.rt-handoff` в его исключения.

## Stages

### 1. Описание

- **Steps:**
    1. Записать правила о каталоге передач
       Check: `grep -c 'rt-handoff' docs/specs/agent-kit/turn-entry/spec.md` → >= 4
    2. Записать сценарии
       Check: `grep -cE '^### SC-AK-20(6[0-9]|7[0-2]) ' docs/specs/agent-kit/turn-entry/scenarios.md` → = 13
- **Readiness sign:** описание называет новый каталог, чтение старого и свой каталог дерева.
- **Verified by:** `grep -cE '^### SC-AK-20(6[0-9]|7[0-2]) ' docs/specs/agent-kit/turn-entry/scenarios.md` — тринадцать сценариев.

### 2. Записки веток

- **Steps:**
    1. Писать записку в новый каталог с файлом исключения
       Check: `set -o pipefail; grep -q 'SC-AK-2060' projects/agent-kit/tests/handoff-write.test.sh && bash projects/agent-kit/tests/handoff-write.test.sh | tail -1` → /, 0 провалов$/
    2. Класть файл исключения командой закрытия и считать запись передачей
       Check: `set -o pipefail; grep -q 'SC-AK-2069' projects/agent-kit/tests/handoff-write.test.sh && grep -q 'SC-AK-2070' projects/agent-kit/tests/handoff-write.test.sh && bash projects/agent-kit/tests/handoff-write.test.sh | tail -1` → /, 0 провалов$/
    3. Читать старую записку, пока новой нет
       Check: `set -o pipefail; grep -q 'SC-AK-2061' projects/agent-kit/tests/turn-entry-load.test.sh && grep -q 'SC-AK-2062' projects/agent-kit/tests/turn-entry-load.test.sh && bash projects/agent-kit/tests/turn-entry-load.test.sh | tail -1` → /, 0 провалов$/
    4. Заводить скрытую папку при запуске захода
       Check: `set -o pipefail; grep -q 'SC-AK-2071' projects/agent-kit/tests/turn-entry-load.test.sh && bash projects/agent-kit/tests/turn-entry-load.test.sh | tail -1` → /, 0 провалов$/
    5. Пустить запись в обе папки у стражей окна и экзамена
       Check: `set -o pipefail; grep -q 'SC-AK-2066' projects/agent-kit/tests/window-fill-guard.test.sh && grep -q 'SC-AK-2067' projects/agent-kit/tests/exam-guard.test.sh && bash projects/agent-kit/tests/exam-guard.test.sh | tail -1 && bash projects/agent-kit/tests/window-fill-guard.test.sh | tail -1` → /, 0 провалов$/
    6. Не требовать правило текстов на записи в новую папку
       Check: `set -o pipefail; grep -q 'SC-AK-2072' projects/agent-kit/tests/skill-gate.test.sh && bash projects/agent-kit/tests/skill-gate.test.sh | tail -1` → /, 0 провалов$/
- **Readiness sign:** пять наборов зелёные с новыми случаями.
- **Verified by:** `bash projects/agent-kit/tests/exam-guard.test.sh` — провалов нет.

### 3. Список ночи

- **Steps:**
    1. Читать список из нового каталога, а старый — пока в новом нет списка
       Check: `set -o pipefail; grep -q 'SC-AK-2063' projects/agent-kit/tests/night-ask-guard.test.sh && grep -q 'SC-AK-2064' projects/agent-kit/tests/night-ask-guard.test.sh && bash projects/agent-kit/tests/night-ask-guard.test.sh | tail -1` → /, 0 провалов$/
    2. Вести список командой ночи в новом каталоге
       Check: `set -o pipefail; grep -q 'SC-AK-2065' projects/agent-kit/tests/turn-exit-guard-night.test.sh && grep -q 'SC-AK-2068' projects/agent-kit/tests/turn-exit-guard-night.test.sh && bash projects/agent-kit/tests/turn-exit-guard-night.test.sh | tail -1` → /, 0 провалов$/
    3. Перевести проверку одобрения кита этого дерева на тот же порядок
       Check: `set -o pipefail; grep -q 'rt-handoff' tools/tests/kit-approval-guard.test.sh && bash tools/tests/kit-approval-guard.test.sh | tail -1` → /ok, 0 failures$/
- **Readiness sign:** ночь по старому списку держится, команда ночи ведёт список в `.rt-handoff`.
- **Verified by:** `bash projects/agent-kit/tests/turn-exit-guard-night.test.sh` — провалов нет.

### 4. Тексты, привязки и раскладка

- **Steps:**
    1. Назвать новый каталог в текстах и картах правил
       Check: `set -o pipefail; grep -q 'claude/handoff' projects/agent-kit/assets/hooks/turn-judge.md && grep -l 'rt-handoff' projects/agent-kit/assets/commands/night.md projects/agent-kit/assets/commands/next-session.md projects/agent-kit/assets/patterns/turn-entry-map.md projects/agent-kit/assets/hooks/turn-judge.md docs/specs/agent-kit/turn-guards/flow-script/exit/spec.md .claude/skills/autonomous-work/implementation.md .claude/skills/turn-entry/implementation.md projects/agent-kit/assets/defaults/gate-map.sh .claude/rt-kit/gate-map.sh | wc -l | tr -d ' '` → = 9
    2. Написать заметку в журнале пакета
       Check: `grep -c 'rt-handoff' projects/agent-kit/CHANGELOG.md` → >= 1
    3. Убрать старое значение по умолчанию у читателей
       Check: `set -o pipefail; { grep -rn ':-.claude/handoff' projects/agent-kit/assets .claude/hooks/kit-approval-guard.sh || true; } | wc -l | tr -d ' '` → = 0
    4. Привязать правила к коду
       Check: `grep -q 'rt-handoff' docs/specs/agent-kit/turn-entry/implementation.md && node tools/check-specs.mjs >/dev/null` → exit 0
    5. Сверить разложенные копии и адреса в текстах
       Check: `grep -q 'rt-handoff' tools/task-flow/source/night.mjs && pnpm run -s agent-kit:check >/dev/null && node tools/check-doc-paths.mjs >/dev/null` → exit 0
- **Readiness sign:** описания, раскладка и адреса сходятся.
- **Verified by:** `node tools/check-specs.mjs` — код 0.

## What this work does not do

- Не переносит и не удаляет старые файлы из `.claude/handoff` и не убирает строку о нём из `.gitignore` дерева.
- Не меняет тексты ночи об обращениях к владельцу: это RT-3789.
- Не добавляет правила разрешений и не меняет режим среды.
- Дерево, само назвавшее каталогом `.claude/handoff`, остаётся с окном: так оно настроено.
