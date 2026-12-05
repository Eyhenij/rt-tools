# План

**Задача:** RT-3954 · **Ветка:** RT-3954-plan-file-before-window
**Spec:** `docs/specs/agent-kit/turn-guards/plan-read/`
**Behaviour:** changes
**Причина:** окно одобрения плана показывает владельцу только превью, и ни правило, ни проверка не требуют отдать ему файл плана целиком до окна — слово владельца «Для одобрения плана ты должен давать файл, чтобы я его открыл, в боковой панели и прочитал полностью»

## Точки

- **A:** окно одобрения плана задачи и эпика стоит, как только роли пути прочли план; владелец видит план
  только превью вопроса. Отдачу файла плана не требует ни закон, ни правило, ни окно: RT-3953 прошла без неё.
- **Эта задача доводит до:** окно о плане задачи и о плане эпика отказано, пока в записи сессии нет удачной
  отдачи владельцу в боковую панель (`SendUserFile`, вид `render`) файла с действующим текстом плана — тем
  самым, что одобряется, названным по его отпечатку. Отказ сам кладёт этот файл в папку передачи и называет
  вызов. Любая правка плана — любым путём — меняет отпечаток и требует новой отдачи. Закон говорит, что
  одобряемое доходит до владельца целиком файлом, правило `task-flow-plan` — что план отдаётся файлом до окна.
- **Признак:** `bash projects/agent-kit/tests/plan-handed.test.sh` — SC-AK-2273…SC-AK-2276 с 0 провалов.
- **Веха G эпика:** выпуск пакета с законом и механизмами эпика RT-3913, поднятый в деревьях; эта задача —
  точка B3c плана эпика.
- **Мера:** нет: окно одобрения не требовало файла плана — поломка, мера эпика меряется после выпуска.

## Решение

| Part | What is chosen |
| --- | --- |
| Modules | `projects/agent-kit/assets/checks/plan-handed.mjs:handedFault` — по вызовам сессии решает, отдан ли владельцу файл действующего текста плана с его отпечатком: вызов инструмента отдачи без отказа хуком и без сбоя, вид `render`, путь файла среди `files`; при отказе кладёт файл в папку передачи и называет вызов; показывает одну функцию; `projects/agent-kit/assets/checks/plan-commands.mjs:planAsk` — окно о плане задачи и о плане эпика, не одобренном ещё, зовёт `handedFault` после доказательств чтения; `projects/agent-kit/assets/checks/flow-plan.mjs:planAskInput` — отдаёт в контекст вызовы сессии, имя инструмента отдачи и папку передачи из окружения хука; `projects/agent-kit/assets/hooks/plan-ask-guard.sh` — читает профиль дерева и передаёт движку `RT_PLAN_FILE_TOOL` и `RT_HANDOFF_DIR`; `projects/agent-kit/assets/defaults/project.sh` — умолчание `RT_PLAN_FILE_TOOL=SendUserFile`, пустое значение снимает проверку |
| Dependencies | `plan-handed.mjs` импортирует только `node:fs` и `node:path`; `plan-commands.mjs` импортирует `plan-handed.mjs`; `flow-plan.mjs` новых импортов не берёт: вызовы даёт источник `session` (`events`, поля `blocked`, `failed`); хук читает профиль в подоболочке, как `turn-exit-guard.sh` |
| Coupling | `projects/agent-kit/assets/checks/plan-handed.mjs` исходящие 0 → 0; `tools/plan-handed.mjs` исходящие 0 → 0; `projects/agent-kit/assets/checks/plan-commands.mjs` исходящие 5 → 6; `projects/agent-kit/assets/checks/flow-plan.mjs` исходящие 10 → 10; `projects/agent-kit/assets/hooks/plan-ask-guard.sh` исходящие 4 → 4; `projects/agent-kit/assets/defaults/project.sh` исходящие 3 → 3; `projects/agent-kit/tests/plan-handed.test.sh` исходящие 0 → 1; `projects/agent-kit/tests/plan-proof.test.sh` исходящие 1 → 1; `projects/agent-kit/tests/cause-steps.test.sh` исходящие 1 → 1 |
| Patterns | Pure Fabrication — `projects/agent-kit/assets/checks/plan-handed.mjs:handedFault`: суд об отдаче файла не принадлежит ни плану, ни ролям, и `plan-commands.mjs` у предела бюджета; отброшено: ветка внутри `planAsk`. Dependency Inversion — `projects/agent-kit/assets/checks/flow-plan.mjs:planAskInput`: вызовы сессии и профиль приходят аргументом; отброшено: чтение записи из `plan-handed.mjs`. Отпечаток в имени файла вместо слежки за правками — отброшено: учёт `Edit`/`Write`, который не видит правку оболочкой, ролью и пересмотры из хода работы |
| Terms | отдача файла плана — удачный вызов инструмента хоста, открывающий файл владельцу в боковой панели; здесь `SendUserFile` с видом `render`; файл отдачи — действующий текст плана, названный `plan-<12 знаков отпечатка>.md` в папке передачи; слова записываются в спеку подобласти |
| Input | вызовы главной записи сессии: нет вызова — отказ; отдан другой файл, файл прежнего отпечатка или `plan.md` — отказ; вид `attach` или без поля `display` — отказ; вызов отказан хуком или упал — отказ; несколько файлов в вызове, среди них файл отдачи — проход; путь абсолютный или от корня дерева — одно; правка плана или строка пересмотра после отдачи — новый отпечаток, отказ до новой отдачи; профиль `RT_PLAN_FILE_TOOL` пустой — проверка снята; хук без профиля дерева — умолчание `SendUserFile`; одобренный план, окно не о плане и выход из режима плана — не судятся. Форма вызова взята из настоящей записи: `{files, status, display, caption}`. Новые: SC-AK-2273…SC-AK-2276, `projects/agent-kit/tests/plan-handed.test.sh` |
| Bounds | окно стоит в точной форме `plan-window`, как раньше; доказательства чтения ролями и строка причины судятся, как раньше; выход из режима плана не судится; закон без путей и без имени инструмента; хост без инструмента отдачи снимает проверку пустой строкой профиля, и отказ называет эту строку; папка передачи вне истории, файл отдачи копию не пачкает |
| Priority | надёжность над простотой: владелец сказал «должен», и память исполнителя шаг не удержала, поэтому его держит машина по отпечатку того, что одобряется |
| Budget | `projects/agent-kit/assets/checks/plan-handed.mjs` до 60; `projects/agent-kit/assets/checks/plan-commands.mjs` до 245; `projects/agent-kit/assets/checks/flow-plan.mjs` до 500; `projects/agent-kit/assets/hooks/plan-ask-guard.sh` до 82; `projects/agent-kit/assets/defaults/project.sh` до 500; `projects/agent-kit/tests/plan-proof.test.sh` до 495; `projects/agent-kit/tests/cause-steps.test.sh` до 125; копии в `tools/`, `.claude/hooks/` и `.claude/rt-kit/defaults/` — по источнику и его строке заголовка; new code files: 1 — a test suite is not counted; new dependencies: 0 |

## Task footprint

| What              | Where |
| ----------------- | ----- |
| Specs (правится)  | `docs/specs/agent-kit/turn-guards/plan-read/handed/spec.md`, `docs/specs/agent-kit/turn-guards/plan-read/handed/scenarios.md`, `docs/specs/agent-kit/turn-guards/plan-read/handed/implementation.md`, `docs/specs/agent-kit/turn-guards/plan-read/spec.md` |
| Laws (правится)   | `projects/agent-kit/assets/laws/work-conduct.md`, `docs/constitution/work-conduct.md` |
| Rules (правится)  | `projects/agent-kit/assets/rules/task-flow-plan.md`, `.claude/skills/task-flow-plan/SKILL.md`, `.claude/skills/task-flow-plan/implementation.md` |
| Code (правится)   | `projects/agent-kit/assets/checks/plan-handed.mjs`, `projects/agent-kit/assets/checks/plan-commands.mjs`, `projects/agent-kit/assets/checks/flow-plan.mjs`, `projects/agent-kit/assets/hooks/plan-ask-guard.sh`, `projects/agent-kit/assets/defaults/project.sh`, `projects/agent-kit/tests/plan-handed.test.sh`, `projects/agent-kit/tests/plan-proof.test.sh`, `projects/agent-kit/tests/cause-steps.test.sh`, `projects/agent-kit/CHANGELOG.md`, `tools/plan-handed.mjs`, `tools/plan-commands.mjs`, `tools/flow-plan.mjs`, `.claude/hooks/plan-ask-guard.sh`, `.claude/rt-kit/defaults/project.sh` |
| Code              | `projects/agent-kit/tests/plan-claims.test.sh`, `projects/agent-kit/tests/metric-events.test.sh`, `projects/agent-kit/assets/task-flow/source/session.mjs`, `projects/agent-kit/assets/hooks/turn-exit-guard.sh` |
| Plans             | `docs/plans/cause-not-symptom.md` |

## What counts as done

- Окно о плане задачи и о плане эпика отказано без удачной отдачи файла его действующего текста в боковую панель.
- Отказ кладёт файл отдачи и называет вызов и строку профиля, которая снимает проверку.
- Закон о ходе работы и правило `task-flow-plan` говорят, что план доходит до владельца файлом целиком до окна.

## Stages

### 1. Движок

- **Steps:**
    1. Суд об отдаче файла плана
       Check: `node --input-type=module -e "const m = await import('./projects/agent-kit/assets/checks/plan-handed.mjs'); console.log(m.handedFault({ calls: [{ name: 'SendUserFile', input: { files: ['/r/d/plan-abcdefabcdef.md'], display: 'render' }, blocked: false, failed: false }], tool: 'SendUserFile', dir: 'd', root: '/r', hash: 'abcdefabcdef00', text: '# План' }))"` → `null`
    2. Окно о плане задачи ждёт отдачи файла
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/plan-handed.test.sh 2>&1 | grep -cE 'ok .*SC-AK-227[34]'` → >= 8
    3. Окно о плане эпика ждёт отдачи файла
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/plan-handed.test.sh 2>&1 | grep -c 'ok .*SC-AK-2275'` → >= 2
    4. Профиль дерева снимает проверку и даёт умолчание
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/plan-handed.test.sh 2>&1 | grep -c 'ok .*SC-AK-2276'` → >= 2
- **Readiness sign:** окно о плане без удачной отдачи файла действующего текста отказано и называет вызов, с отдачей стоит.
- **Verified by:** `bash projects/agent-kit/tests/plan-handed.test.sh` — 0 провалов.

### 2. Тексты

- **Steps:**
    1. Статья закона о плане файлом
       Check: `grep -c 'reaches the owner whole, as a file' docs/constitution/work-conduct.md` → = 1
    2. Статья правила о плане файлом
       Check: `grep -c 'handed to the owner as a file' .claude/skills/task-flow-plan/SKILL.md` → = 1
    3. Подобласть спеки отдачи файла
       Check: `grep -c '^### SC-AK-227[3-6]' docs/specs/agent-kit/turn-guards/plan-read/handed/scenarios.md` → = 4
    4. Журнал пакета
       Check: `grep -c 'файл плана в боковой панели' projects/agent-kit/CHANGELOG.md` → >= 1
- **Readiness sign:** закон, правило, спека и журнал называют отдачу файла плана.
- **Verified by:** `node tools/check-specs.mjs` и `pnpm run agent-kit:check` — без отказов.

## What this work does not do

- Выход из режима плана не судится: файл режима лежит вне дерева, а карточка называет план задачи и эпика.
- Правоту плана не судит: отдача файла не доказывает, что владелец его прочёл, — только что файл перед ним.
