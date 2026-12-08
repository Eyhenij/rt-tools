# План

**Task:** RT-4046 · **Branch:** RT-4046-one-affected-command
**Описание фичи:** не нужно — задача меняет выбор проверок в наборе перед отправкой и в CI; что она делает,
названо в плане эпика `docs/plans/affected-tests-only.md`, точка B2
**Behaviour:** changes
**Причина:** набор перед отправкой и CI выбирают тяжёлые шаги двумя разными механизмами — картой путей
`rt_push_touched` и признаком `docs_only`, — и CI пропускает только чистые тексты — план эпика
`docs/plans/affected-tests-only.md` и слово владельца «делай только nx affected, как локально так и в ci,
механизм должен быть одни и везде одинаков».

## Points

- **A:** набор перед отправкой печатает тяжёлые строки по карте `rt_push_touched` и отдельную строку сценариев
  дерева, CI держит 9 шагов с условием `docs_only`; PR #4038 без файлов кита в CI снимал витрину 554 с, гнал
  сквозные тесты 301 + 64 с и все 203 файла сценариев пакета 649 с (`gh run view 47981535203`). Выбор сценариев
  пакета (`projects/agent-kit/tests/select-suites.sh`) на паре `997bfa3d0^1..997bfa3d0` отвечает пусто, то есть
  все 203.
- **This task reaches:** набор перед отправкой и шаг CI зовут одну команду `pnpm run test:affected` с базой; она
  берёт проекты, затронутые и по базе с вершиной, и по списку файлов без текстов, и гонит на них лёгкие цели
  параллельно, тяжёлые — по одной в постоянном порядке.
- **Sign:** `node tools/test-affected.mjs --print-tasks` на паре `997bfa3d0^1..997bfa3d0` и на паре
  `31920b4b6^..31920b4b6` (правка корневого `package.json`) не печатает `visual`, `e2e`, `image`,
  `schema-drift`; правка только текстов печатает «только тексты: целей нет»; набор перед отправкой и шаг CI
  называют одну строку `pnpm run test:affected`; видит исполнитель, роли ревью и владелец в PR.
- **Milestone G of the epic:** PR в `main` без файлов кита, входа и админки проходит CI без снимков, сквозных
  тестов, стендов и образов. Эта задача даёт сам выбор; время меряется на первом PR после слияния эпика.
- **Metric:** время CI на PR без кода кита, входа и админки: вниз.

Отступления RT-4046 от B2 плана эпика, они вносятся в план эпика этой задачей (шаг 3.10):

- проекты — пересечение двух ответов nx: ответ по списку файлов считает правку корневого JSON и lock-файла
  правкой всего файла и поднимает 117 из 121 проекта, а ответ по базе с вершиной сравнивает их по ключам, но не
  умеет отбросить тексты;
- тексты — `docs/` кроме `docs/specs/`, и `*.md`, `*.mdx` вне `.claude/`, `docs/specs/` и `projects/agent-kit/`:
  спеки и правила читают сценарии дерева, тексты пакета он собирает в себя. `CONTEXT.md` кита и страницы `*.mdx`
  витрины — тексты: их сборку в пакет и в витрину проверяет ночной полный запуск (RT-4047);
- функция `rt_push_touched` остаётся: её читает проверка покрытия сквозными тестами
  (`.claude/hooks/e2e-coverage-guard.sh`); набор перед отправкой её больше не зовёт;
- выбор сценариев пакета для пути `assets/` берёт сценарии, которые называют файл или хук и проверку, которые
  его называют; путь, который не называет ни один, отвечает `none` и не берёт ни одного; путь `src/` берёт все;
- в CI сквозные тесты админки идут по разделам правки (`e2e-specs.sh`), снимки — по затронутым историям; полный
  набор — ночью (RT-4047).

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | `tools/test-affected.mjs:codePaths` — отбрасывает тексты; `tools/test-affected.mjs:affectedProjects` — пересечение проектов `nx show projects --affected` по базе с вершиной и по списку файлов без текстов; `tools/test-affected.mjs:affectedCommands` — строит вызов `nx run-many` лёгких целей параллельно и по одному вызову на тяжёлую цель в порядке `schema-drift`, `e2e`, `image`, `visual`; `tools/test-affected.mjs:main` — читает изменённые файлы `git diff --no-renames` от базы, отказывает на базе, которую копия не читает, передаёт целям `RT_AFFECTED_BASE`, `RT_AFFECTED_HEAD`, `RT_SUITES_BASE`; `projects/agent-kit/tests/select-suites.sh:rt_select_suites` — для пути пакета под assets берёт сценарии по имени файла через хуки и проверки, которые его называют; `projects/agent-kit/tests/run.sh` читает ответ `none`; `.claude/rt-kit/project.sh:rt_push_checks` — одна строка `pnpm run test:affected` с базой вместо тяжёлых строк, строк `nx affected`, стилей и сценариев дерева; `.claude/rt-kit/project-texts.sh:rt_push_check_unread` — пути, которые эта строка не читает; `.claude/rt-kit/project-heavy.sh:rt_push_check_heavy` и `rt_push_subject` знают строку, `rt_admin_e2e_step` уходит |
| Dependencies | `tools/test-affected.mjs` зовёт `git` и `nx` процессами и не импортирует модулей дерева; набор перед отправкой и шаг CI зовут его через `package.json`; база набора — база отправки (ветка эпика или предыдущая ветка цепочки), база CI — `origin/main`; цель `visual` ставит браузер сама, перед вызовом `e2e` его ставит `tools/test-affected.mjs:affectedCommands`, база стенда админки поднимается его `stand/up.mjs`; шаг CI «Докер без помощника ключей» идёт всегда и без демона предупреждает, а не падает |
| Coupling | `tools/test-affected.mjs` входящие 0 → 0, исходящие 0 → 0; `projects/agent-kit/tests/select-suites.sh` исходящие 0 → 0; `projects/agent-kit/tests/run.sh` исходящие 1 → 1; циклов нет; импортов мимо входа нет |
| Patterns | Strategy — `tools/test-affected.mjs:affectedCommands`; цели — таблица строк, новая цель — строка без новой ветки кода; dropped: ветвление по путям, как в `rt_push_touched` |
| Terms | «затронутый», «цель», «проект» — слова nx; «тексты» — пути, которые отбрасывает `codePaths`; «набор перед отправкой» есть в глоссарии; новых слов нет |
| Input | из git: список изменённых файлов от базы до вершины — только `docs/README.md` → «только тексты: целей нет»; `prisma/schema.prisma` → `message-bus:schema-drift`; правка скрипта в корневом `package.json` → тяжёлых целей нет; база `no-such-ref` → отказ с кодом 1 и словами «is not readable». no number: сценарии дерева в `tools/tests` не нумеруются; `tools/tests/test-affected.test.sh` |
| Bounds | цели nx и их проекты из RT-4045 не меняются, кроме команды `visual`; настройки запуска сквозных наборов не меняются; лёгкие проверки набора и CI (`check-*`, Angular Doctor 11 с, вес кита 7 с, неиспользуемое 7 с, Java и Maven темы 1 с) остаются своими строками и шагами на каждом PR; `rt_push_touched` и проверка покрытия сквозными тестами не меняются; `push-inputs` и разложенные файлы пакета не меняются |
| Priority | надёжность важнее скорости: база, которую копия не читает, — отказ, а не пустой зелёный итог; тяжёлые цели идут по одной, сквозные тесты раньше снимков |
| Budget | `tools/test-affected.mjs` до 160; `projects/agent-kit/tests/select-suites.sh` плюс 40; `.claude/rt-kit/project.sh` минус 20; новых файлов кода: 1; новых зависимостей: 0 |

## Task footprint

| What | Where |
| --- | --- |
| Code (новый) | `tools/test-affected.mjs` |
| Code (правится) | `projects/agent-kit/tests/select-suites.sh` |
| Code (правится) | `projects/agent-kit/tests/run.sh` |
| Config (правится) | `package.json` |
| Config (правится) | `tools/visual/project.json` |
| CI (правится) | `.github/workflows/ci.yml` |
| Config (правится) | `.claude/rt-kit/project.sh` |
| Config (правится) | `.claude/rt-kit/project-heavy.sh` |
| Config (правится) | `.claude/rt-kit/project-texts.sh` |
| Config (правится) | `.claude/rt-kit/checks.json` |
| Config (правится) | `.claude/rt-kit/gate-map.sh` |
| Tests (новый) | `tools/tests/test-affected.test.sh` |
| Tests (правится) | `tools/tests/push-heavy-subjects.test.sh` |
| Tests (правится) | `projects/agent-kit/tests/tree-push-checks.test.sh` |
| Tests (правится) | `projects/agent-kit/tests/select-suites.test.sh` |
| Rules (правится) | `.claude/skills/deploy-flow/implementation.md` |
| Rules (правится) | `.claude/skills/git-workflow-push/implementation.md` |
| Rules (правится) | `.claude/skills/ui-component-tests/pitfalls-2.md` |
| Rules (правится) | `.claude/skills/lib-layers/implementation.md` |
| Rules (правится) | `.claude/skills/git-workflow/implementation.md` |
| Rules (правится) | `.claude/skills/typescript-conventions/implementation.md` |
| Rules (правится) | `.claude/skills/styling-bem/implementation.md` |
| Tests (правится) | `tools/tests/gate-map-loop.test.sh` |
| Specs (правится) | `docs/specs/agent-kit/delivery-gate/implementation.md` |
| Specs (правится) | `docs/specs/ui-kit-v2/snapshots/spec.md` |
| Specs (правится) | `docs/specs/ui-kit-v2/snapshots/implementation.md` |
| Docs (правится) | `docs/plans/affected-tests-only.md` |

## What counts as done

- Все шаги совпали по `step N.M`.
- Живая проверка записана в progress: `pnpm run test:affected` на правке одного текста и на правке одной истории
  кита прошёл на машине исполнителя с итогом и временем, снимки напечатали «снять: 1 из».
- Набор перед отправкой зелёный и называет одну строку `pnpm run test:affected`.

## Stages

### 1. Одна команда

- **Steps:**
    1. Тексты отбрасываются: правка только текстов не даёт ни одной задачи
       Check: `node tools/test-affected.mjs --files=docs/README.md,projects/ui-kit-v2/README.md,projects/ui-kit-v2/docs/Colors.mdx,projects/ui-kit-v2/src/lib/components/CONTEXT.md --print-tasks` → `только тексты: целей нет`
    2. Код кита поднимает лёгкие и тяжёлые цели
       Check: `set -o pipefail; node tools/test-affected.mjs --files=projects/ui-kit-v2/src/lib/components/accordion/rt-accordion.component.ts --print-tasks | grep -cxE '@rt-tools/ui-kit-v2:(lint|typecheck|test|build|verify|lint-styles)|visual-tests:visual'` → = 7
    3. Схема поднимает проверку миграций
       Check: `set -o pipefail; node tools/test-affected.mjs --files=prisma/schema.prisma --print-tasks | grep -cx 'message-bus:schema-drift'` → = 1
    4. Правка обвязки и проверок дерева не поднимает тяжёлых целей
       Check: `set -o pipefail; node tools/test-affected.mjs --base=997bfa3d0^1 --head=997bfa3d0 --print-tasks | awk '/:(visual|e2e|image|schema-drift)$/{n++} END{print n+0}'` → = 0
    5. Правка корневого `package.json` не поднимает тяжёлых целей, а сценарии дерева поднимает
       Check: `set -o pipefail; node tools/test-affected.mjs --base=31920b4b6^ --head=31920b4b6 --print-tasks | awk '/:(visual|e2e|image|schema-drift)$/{n++} /^@rt\/workspace:test-hooks$/{t++} END{print n+0, t+0}'` → `0 1`
    6. Тяжёлые цели идут в постоянном порядке
       Check: `set -o pipefail; node tools/test-affected.mjs --files=prisma/schema.prisma,projects/ui-kit-v2/src/lib/components/accordion/rt-accordion.component.ts --print-tasks | awk -F: '$NF~/^(schema-drift|e2e|image|visual)$/ && !s[$NF]++{o=o (o?" ":"") $NF} END{print o}'` → `schema-drift e2e image visual`
    7. Каждый вызов тяжёлой цели идёт по одной задаче за раз
       Check: `set -o pipefail; node tools/test-affected.mjs --files=prisma/schema.prisma,projects/ui-kit-v2/src/lib/components/accordion/rt-accordion.component.ts --print-commands | awk '/-t (schema-drift|e2e|image|visual)( |$)/{n++; if ($0 ~ /--parallel=1/) p++} END{print n+0, p+0}'` → `4 4`
    8. База, которую копия не читает, — отказ с кодом 1 и словами
       Check: `node -e "const r=require('child_process').spawnSync('node',['tools/test-affected.mjs','--base=no-such-ref','--print-tasks'],{encoding:'utf8'});console.log(r.status, /no-such-ref is not readable/.test(r.stdout+r.stderr))"` → `1 true`
    9. Команда `test:affected` в `package.json`, прежняя `check:affected` уходит в неё
       Check: `node -p "const s=require('./package.json').scripts; s['test:affected']+' '+('check:affected' in s)"` → `node tools/test-affected.mjs false`
    10. Сценарий команды зелёный
       Check: `bash tools/tests/test-affected.test.sh >/dev/null 2>&1 && echo ok` → `ok`
- **Readiness sign:** команда печатает задачи по изменённым файлам, тексты и корневой JSON не поднимают тяжёлого,
  плохая база — отказ.
- **Verified by:** `node tools/test-affected.mjs --base=31920b4b6^ --head=31920b4b6 --print-tasks` — без `visual`, `e2e`, `image`, `schema-drift`.

### 2. Цели готовят себя, сценарии пакета — по файлу

- **Steps:**
    1. Цель `visual` ставит браузер сама, вызов `e2e` команда ставит браузер перед собой
       Check: `set -o pipefail; cat tools/visual/project.json tools/test-affected.mjs | grep -c 'install chromium'` → = 2
    2. Выбор сценариев пакета на паре `997bfa3d0^1..997bfa3d0` берёт часть, а не все
       Check: `set -o pipefail; n=$(git diff --name-only 997bfa3d0^1 997bfa3d0 | (cd projects/agent-kit/tests && bash ./select-suites.sh) | grep -vx none | wc -l); [ "$n" -gt 0 ] && [ "$n" -lt 203 ] && echo ok` → `ok`
    3. Общая настройка проверок берёт сценарии через проверки, которые её называют
       Check: `set -o pipefail; echo projects/agent-kit/assets/checks/rt-kit-checks.config.mjs | (cd projects/agent-kit/tests && bash ./select-suites.sh) | wc -l | tr -d ' '` → >= 32
    4. Текст правил пакета берёт сценарии, читающие `assets/rules`
       Check: `set -o pipefail; echo projects/agent-kit/assets/rules/testing.md | (cd projects/agent-kit/tests && bash ./select-suites.sh) | wc -l | tr -d ' '` → = 7
    5. Путь `assets/`, который не называет ни один сценарий, не берёт ни одного
       Check: `set -o pipefail; echo projects/agent-kit/assets/checks/no-such-file.mjs | (cd projects/agent-kit/tests && bash ./select-suites.sh)` → `none`
    6. Прогон сценариев пакета на ответе `none` не берёт ни одного
       Check: `grep -c '"\$picked" = none' projects/agent-kit/tests/run.sh` → >= 1
    7. Сценарий выбора сценариев пакета зелёный и знает ответ `none`
       Check: `bash projects/agent-kit/tests/select-suites.test.sh >/dev/null 2>&1 && grep -c none projects/agent-kit/tests/select-suites.test.sh` → >= 1
- **Readiness sign:** цели идут без шагов CI вокруг, правка пакета правил берёт свои сценарии, а не все 203.
- **Verified by:** `echo projects/agent-kit/assets/rules/testing.md | (cd projects/agent-kit/tests && bash ./select-suites.sh)` — 7 файлов.

### 3. Набор перед отправкой и CI зовут одну команду

- **Steps:**
    1. Набор перед отправкой печатает одну строку `test:affected` и ни одной тяжёлой, `nx affected`, стилей и сценариев дерева
       Check: `set -o pipefail; bash -c '. .claude/rt-kit/defaults/project.sh; . .claude/rt-kit/project.sh; rt_push_checks origin/main' 2>/dev/null | awk '/test:affected/{a++} /nx (affected|run)|visual-gate|tools\/tests\/run\.sh|lint:styles|docker build/{b++} END{print a+0, b+0}'` → `1 0`
    2. CI зовёт ту же команду одним шагом, признака `docs_only` нет
       Check: `printf '%s %s\n' "$(grep -c 'pnpm run test:affected' .github/workflows/ci.yml)" "$(grep -c docs_only .github/workflows/ci.yml)"` → `1 0`
    3. Шаг CI настройки Docker без демона предупреждает, а не падает
       Check: `set -o pipefail; sed -n '/name: Докер без помощника ключей/,/name: Hook scenarios/p' .github/workflows/ci.yml | awk '/exit 1/{n++} END{print n+0}'` → = 0
    4. Сверка набора с CI зелёная и называет шаг «Affected»
       Check: `grep -q '"Affected"' .claude/rt-kit/checks.json && node tools/check-push-gate.mjs >/dev/null 2>&1 && echo ok` → `ok`
    5. Сценарий тяжёлых шагов набора дерева знает строку `test:affected` и зелёный
       Check: `set -o pipefail; grep -q 'test:affected' tools/tests/push-heavy-subjects.test.sh && bash tools/tests/push-heavy-subjects.test.sh 2>&1 | tail -1` → /, 0 failures$/
    6. Сценарий набора пакета по предмету правки знает строку `test:affected` и зелёный
       Check: `set -o pipefail; grep -q 'test:affected' projects/agent-kit/tests/tree-push-checks.test.sh && bash projects/agent-kit/tests/tree-push-checks.test.sh 2>&1 | tail -1` → /, 0 расхождений$/
    7. Отметка строки переживает коммит папки задачи
       Check: `set -o pipefail; bash -c '. .claude/rt-kit/project-texts.sh; rt_push_check_unread "pnpm run test:affected -- --base=x"' | grep -c 'docs/tasks'` → >= 1
    8. Строка тяжёлая для набора, и карта правил зовёт на неё правило стенда
       Check: `bash -c '. .claude/rt-kit/defaults/push.sh; . .claude/rt-kit/project-heavy.sh; rt_push_check_heavy "pnpm run test:affected -- --base=x"' && grep -q 'test:affected' tools/tests/gate-map-loop.test.sh && bash tools/tests/gate-map-loop.test.sh >/dev/null 2>&1 && echo ok` → `ok`
    9. Тексты правил и спеки называют одну команду
       Check: `printf '%s %s\n' "$(grep -rl 'check:affected' .claude/skills docs/specs | wc -l | tr -d ' ')" "$(grep -l 'test:affected' .claude/skills/deploy-flow/implementation.md docs/specs/agent-kit/delivery-gate/implementation.md docs/specs/ui-kit-v2/snapshots/spec.md | wc -l | tr -d ' ')"` → `0 3`
    10. Отступления этой задачи записаны в план эпика
       Check: `grep -c 'Отступления RT-4046' docs/plans/affected-tests-only.md` → >= 1
- **Readiness sign:** набор перед отправкой и шаг CI называют одну команду, сверка набора с CI зелёная.
- **Verified by:** `node tools/check-push-gate.mjs` — код 0.

## What this work does not do

- Не заводит ночной и ручной полный запуск — RT-4047; там же правится строка правила `git-workflow-push` о
  полном наборе на пути в `main`.
- Не убирает `rt_push_touched`: её читает проверка покрытия сквозными тестами.
- Не меняет лёгкие проверки набора и CI и их порядок.
- Не правит разложенный `tools/push-inputs.mjs`: запись следа читает строку `test:affected` как лёгкую, и это
  предложение в пакет.
- Не возвращает предел в 10 минут шага миграций: под одним шагом действует предел задания.
