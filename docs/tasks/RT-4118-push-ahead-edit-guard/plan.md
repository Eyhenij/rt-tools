# План

**Task:** RT-4118 · **Branch:** RT-4118-push-ahead-edit-guard
**Путь:** полный · новая охрана пакета, правила пакета и дерева, проверка сверки итога и карта охраны
**Behaviour:** unchanged — охраны и тексты пакета правил, кода приложений нет: «заведи новый эпик с доработками»
**Причина:** набор перед пушем видит правку копии только после шага, а охрана правки и порядок «сначала чтение роли, потом набор» нигде не держатся; исполнитель узнаёт это красным или «не судим» набором и запускает его заново — `docs/plans/post-049-fixes.md`, RT-4118

## Точки

- **A:** правка копии инструментом правки под идущим набором проходит, и набор кончается «не судим» (RT-4108); набор, запущенный рядом с чтением `qa-engineer`, краснеет на шаге сверки итога (RT-4113), а отказ не отличает идущее чтение от пропущенного; слова «gh pr create» в тексте коммита требуют двух правил цикла.
- **Эта задача доводит до:** правка копии под живым набором отказана до записи с номером процесса; правила велят читать дифф до набора; отказ называет идущее чтение; текст коммита охрану открытия PR не будит.
- **Признак:** сценарии `SC-AK-90009`, `SC-AK-90010` набора `projects/agent-kit/tests/push-ahead-edit-guard.test.sh` и `SC-AK-90011` набора `projects/agent-kit/tests/cause-steps.test.sh` зелёные; карта охраны на `git commit -m "… gh pr create …"` не печатает `task-delivery-loop-run`. Сегодня наборов и сценариев нет, а карта печатает.

## След задачи

| Что | Где |
| --- | --- |
| Охрана правки под набором (правится) | `projects/agent-kit/assets/hooks/push-ahead-edit-guard.sh` |
| Раскладка охраны (правится) | `.claude/hooks/push-ahead-edit-guard.sh` |
| Таблица решений (правится) | `projects/agent-kit/assets/checks/decision-table.json` |
| Раскладка таблицы решений (правится) | `tools/decision-table.json` |
| Набор охраны (правится) | `projects/agent-kit/tests/push-ahead-edit-guard.test.sh` |
| Спека набора и копии (правится) | `docs/specs/agent-kit/push-ahead-copy/` |
| Правило пакета о пуше, три варианта (правится) | `projects/agent-kit/assets/rules/git-workflow-push.github.md` |
| Правило пакета о пуше, GitLab (правится) | `projects/agent-kit/assets/rules/git-workflow-push.gitlab.md` |
| Правило пакета о пуше, Azure (правится) | `projects/agent-kit/assets/rules/git-workflow-push.azure.md` |
| Раскладка правила о пуше (правится) | `.claude/skills/git-workflow-push/SKILL.md` |
| Компаньон правила о пуше (правится) | `.claude/skills/git-workflow-push/implementation.md` |
| Правило цикла задачи (правится) | `.claude/skills/task-delivery-loop/SKILL.md` |
| Паттерн цикла задачи (правится) | `.claude/skills/task-delivery-loop-run/SKILL.md` |
| Сверка итога, источник (правится) | `projects/agent-kit/assets/checks/plan-drift.mjs` |
| Сверка итога, раскладка (правится) | `tools/plan-drift.mjs` |
| Набор сверки итога (правится) | `projects/agent-kit/tests/cause-steps.test.sh` |
| Спека сверки итога (правится) | `docs/specs/agent-kit/turn-guards/plan-read/plan-drift/` |
| Карта охраны дерева (правится) | `.claude/rt-kit/gate-map.sh` |
| Сценарии карты охраны (правится) | `tools/tests/gate-map-loop.test.sh` |
| План эпика (правится) | `docs/plans/post-049-fixes.md` |

## Решение

| Part | What is chosen |
| --- | --- |
| Modules | `projects/agent-kit/assets/hooks/push-ahead-edit-guard.sh:set_running` — отказывает правку пути внутри копии, пока номер набора в git-каталоге назван живым процессом набора; показывает только отказ через таблицу решений. `projects/agent-kit/assets/checks/plan-drift.mjs:diffProofFault` — называет незаконченное чтение `qa-engineer` своим отказом. `.claude/rt-kit/gate-map.sh:prcreate` — читает вызов открытия PR только там, где стоит команда |
| Dependencies | охрана читает `hooks/hook-input.sh` и `hooks/decide.sh`, её зовёт диспетчер по строке `rt-hook`; её не импортирует никто; `plan-drift.mjs` новых импортов не получает |
| Coupling | `projects/agent-kit/assets/checks/plan-drift.mjs` исходящие 0 → 0; `projects/agent-kit/assets/hooks/push-ahead-edit-guard.sh` — кода нет: оболочка, проверка связей её не считает |
| Patterns | Guard — `projects/agent-kit/assets/hooks/push-ahead-edit-guard.sh:set_running`, правка под набором портит прогон; dropped: разбор команды оболочки — запись оболочкой набор ловит кодом 101 |
| Terms | новых слов нет: «набор впереди» и «изменённая копия» определены в спеке `push-ahead-copy` |
| Input | от хоста: Edit, Write, NotebookEdit, MultiEdit с путём внутри копии и вне её; номер набора живой, мёртвый, чужого процесса, без файла; отказывается только путь внутри копии под живым номером. Новые: SC-AK-90009…SC-AK-90010; `projects/agent-kit/tests/push-ahead-edit-guard.test.sh`. Записи ролей: законченное чтение, незаконченное, никакого. Новые: SC-AK-90011; `projects/agent-kit/tests/cause-steps.test.sh` |
| Bounds | коды и строки набора впереди не меняются; передача сессии пишет как прежде; запись оболочкой здесь не судится; карта охраны пакета не трогается |
| Priority | надёжность над скоростью: лишний прогон набора стоит минуты, ложный отказ правки вне набора — работу |
| Budget | `projects/agent-kit/assets/hooks/push-ahead-edit-guard.sh` до 90 строк; `projects/agent-kit/assets/checks/plan-drift.mjs` плюс 6; `.claude/rt-kit/gate-map.sh` плюс 4; new code files: 1; new dependencies: 0 |

## Этапы

### 1. Охрана правки копии под набором

- **Steps:**
    1. Охрана пакета отказывает правку копии под живым набором, сценарии держат это
       Check: `set -o pipefail; grep -q '^### SC-AK-90009 ' docs/specs/agent-kit/push-ahead-copy/scenarios.md && grep -q '^### SC-AK-90010 ' docs/specs/agent-kit/push-ahead-copy/scenarios.md && bash projects/agent-kit/tests/push-ahead-edit-guard.test.sh 2>&1 | tail -1` → /^гард правки под набором: [0-9]+ ok, 0 провалов$/
    2. Таблица решений несёт строку охраны
       Check: `node -e "JSON.parse(require('fs').readFileSync('projects/agent-kit/assets/checks/decision-table.json','utf8'))" && grep -c '"hook": "push-ahead-edit-guard.sh"' projects/agent-kit/assets/checks/decision-table.json` → = 1
    3. Правило пакета о пуше во всех вариантах называет копию неизменной под набором, компаньон связывает статью с охраной
       Check: `set -o pipefail; [ "$(cat projects/agent-kit/assets/rules/git-workflow-push.github.md projects/agent-kit/assets/rules/git-workflow-push.gitlab.md projects/agent-kit/assets/rules/git-workflow-push.azure.md | grep -c 'The copy stays as the run ahead read it until the run ends')" = 3 ] && grep -c '^- \*\*The copy stays as the run ahead read it until the run ends, the task folder included\.\*\* — `projects/agent-kit/assets/hooks/push-ahead-edit-guard.sh' .claude/skills/git-workflow-push/implementation.md` → = 1
    4. Раскладка несёт охрану и статью, раскладка чистая
       Check: `pnpm -s run agent-kit:check >/dev/null 2>&1 && test -x .claude/hooks/push-ahead-edit-guard.sh && grep -c 'The copy stays as the run ahead read it until the run ends' .claude/skills/git-workflow-push/SKILL.md` → = 1

### 2. Порядок чтения и набора

- **Steps:**
    1. Правило и паттерн цикла велят читать дифф до набора и не трогать ход работы под ним
       Check: `[ "$(grep -c -e 'starts on the answer of its .qa-engineer.' -e 'the progress included' .claude/skills/task-delivery-loop/SKILL.md)" = 2 ] && [ "$(wc -l < .claude/skills/task-delivery-loop-run/SKILL.md)" -le 329 ] && grep -c 'qa-engineer. reads the diff first' .claude/skills/task-delivery-loop-run/SKILL.md` → = 1

### 3. Отказ называет идущее чтение

- **Steps:**
    1. Сверка итога отличает незаконченное чтение от пропущенного, сценарий держит это
       Check: `set -o pipefail; grep -q '^### SC-AK-90011 ' docs/specs/agent-kit/turn-guards/plan-read/plan-drift/scenarios.md && [ "$(VERBOSE=1 bash projects/agent-kit/tests/cause-steps.test.sh 2>&1 | grep -c '^  ok   SC-AK-90011')" -ge 2 ] && bash projects/agent-kit/tests/cause-steps.test.sh 2>&1 | tail -1` → /^причина на каждом шаге: [0-9]+ ok, 0 провалов$/

### 4. Текст коммита не будит охрану открытия PR

- **Steps:**
    1. Карта охраны читает вызов открытия PR только там, где стоит команда
       Check: `set -o pipefail; m() { bash -c '. .claude/rt-kit/defaults/gate-map.sh; . .claude/rt-kit/gate-map.sh; skill_for bash "$1" ""' _ "$1"; }; [ "$(m 'git commit -m "docs: the map reads gh pr create"' | grep -cx task-delivery-loop-run)" = 0 ] && [ "$(m '(gh pr create --fill)' | grep -cx task-delivery-loop-run)" = 1 ] && grep -q 'commit message naming the opening' tools/tests/gate-map-loop.test.sh && bash tools/tests/gate-map-loop.test.sh 2>&1 | tail -1` → /^gate-map-loop: [0-9]+ ok, 0 failures$/

### 5. План эпика

- **Steps:**
    1. План эпика отмечает RT-4113 влитой и даёт признак RT-4118
       Check: `awk '/^\| 4 .*RT-4113.*\| влито/{a++} /^- \*\*B \(RT-4118\):\*\*.*push-ahead-edit-guard\.test\.sh/{b++} END{print (a && b) ? "ok" : "red a=" a+0 " b=" b+0}' docs/plans/post-049-fixes.md` → `ok`

Проверки сегодня красные: наборов `push-ahead-edit-guard.test.sh` и сценариев SC-AK-90009…SC-AK-90011 нет, строки в таблице решений нет, фраз правил нет, карта на текст коммита печатает `task-delivery-loop-run`, план эпика `red a=0 b=0`. Номера сценариев дала `pnpm run spec:next-id SC-AK`. Набор таблицы решений идёт три минуты и стоит в наборе перед пушем, поэтому шаг 1.2 сверяет строку и разбор файла. Шаг 1.4 соединяет раскладку `&&` со счётом статьи, иначе он зелёный до работы. Паттерн цикла стоит на пределе 329 строк, поэтому новая фраза ложится внутрь абзаца. Тексты проверяются ещё `node tools/check-file-size.mjs` после `pnpm run agent-kit:sync`, `node tools/check-doc-paths.mjs` и `node tools/check-specs.mjs`.
