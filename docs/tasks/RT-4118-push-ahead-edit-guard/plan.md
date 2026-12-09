# План

**Task:** RT-4118 · **Branch:** RT-4118-push-ahead-edit-guard
**Путь:** полный · новая охрана пакета, правила пакета и дерева, проверка сверки итога и карта охраны
**Behaviour:** unchanged — охраны и тексты пакета правил, кода приложений нет: «заведи новый эпик с доработками»
**Причина:** правку копии под идущим набором ничто не отказывает, а правила велят запускать набор рядом с чтением роли, хотя его шаг берёт только законченное чтение; исполнитель узнаёт это красным или «не судим» набором и запускает его заново — `docs/plans/post-049-fixes.md`, RT-4118

## Точки

- **A:** правка копии инструментом правки под идущим набором проходит, и набор кончается «не судим» (RT-4108); правила велят запускать набор в одном сообщении с ролями, и он краснеет на шаге сверки итога, пока чтение `qa-engineer` не кончилось (RT-4113), а отказ не отличает идущее чтение от пропущенного; слова «gh pr create» в тексте коммита требуют двух правил цикла.
- **Эта задача доводит до:** правка копии под живым набором отказана до записи с номером процесса; правила велят запускать набор на ответе `qa-engineer`; отказ называет идущее чтение; текст коммита охрану открытия PR не будит.
- **Признак:** сценарии `SC-AK-2543`, `SC-AK-2544` набора `projects/agent-kit/tests/push-ahead-edit-guard.test.sh` и `SC-AK-2545` набора `projects/agent-kit/tests/cause-steps.test.sh` зелёные; карта охраны на текст в кавычках `"docs: gh pr create in the body"` не печатает `task-delivery-loop-run`. Сегодня набора и сценариев нет, а карта печатает.

## След задачи

| Что | Где |
| --- | --- |
| Охрана правки под набором (правится) | `projects/agent-kit/assets/hooks/push-ahead-edit-guard.sh` |
| Раскладка охраны (правится) | `.claude/hooks/push-ahead-edit-guard.sh` |
| Общий помощник набора (правится) | `projects/agent-kit/assets/hooks/git-guard-push-marks.sh` |
| Набор впереди (правится) | `projects/agent-kit/assets/hooks/git-guard-push-ahead.sh` |
| Передача сессии (правится) | `projects/agent-kit/assets/hooks/handoff-write.sh` |
| Раскладка хуков набора и передачи (правится) | `.claude/hooks/` |
| Таблица решений (правится) | `projects/agent-kit/assets/checks/decision-table.json` |
| Раскладка таблицы решений (правится) | `tools/decision-table.json` |
| Спека таблицы решений (правится) | `docs/specs/agent-kit/decision-table/spec.md` |
| Цепочки таблицы решений (правится) | `docs/specs/agent-kit/decision-table/scenarios.md` |
| Набор охраны (правится) | `projects/agent-kit/tests/push-ahead-edit-guard.test.sh` |
| Счёт охран с правилом (правится) | `projects/agent-kit/tests/metric-events.test.sh` |
| Спека набора и копии (правится) | `docs/specs/agent-kit/push-ahead-copy/` |
| Правило пакета о пуше, GitHub (правится) | `projects/agent-kit/assets/rules/git-workflow-push.github.md` |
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
| Modules | `projects/agent-kit/assets/hooks/push-ahead-edit-guard.sh:set_running` — отказывает правку пути внутри копии, пока набор жив; показывает только отказ через таблицу решений. `projects/agent-kit/assets/hooks/git-guard-push-marks.sh:rt_push_ahead_running` — одно место, где знают файл номера набора и проверяют, что процесс жив и это набор; его читают охрана, `git-guard-push-ahead.sh:run_mark` и `handoff-write.sh:push_running`. `projects/agent-kit/assets/checks/plan-drift.mjs:diffProofFault` — называет незаконченное чтение `qa-engineer` своим отказом. `.claude/rt-kit/gate-map.sh:prcreate` — читает вызов открытия PR только там, где стоит команда |
| Dependencies | охрана читает `hooks/hook-input.sh`, `hooks/decide.sh` и `hooks/git-guard-push-marks.sh`; её зовёт диспетчер по строке `rt-hook`; передача сессии читает помощник вместо своей копии проверки; `plan-drift.mjs` новых импортов не получает |
| Coupling | `projects/agent-kit/assets/checks/plan-drift.mjs` исходящие 0 → 0; `projects/agent-kit/assets/hooks/push-ahead-edit-guard.sh` — кода нет: оболочка, проверка связей её не считает |
| Patterns | Guard — `projects/agent-kit/assets/hooks/push-ahead-edit-guard.sh:set_running`, правка под набором портит прогон; dropped: разбор команды оболочки — запись оболочкой набор ловит кодом 101, а план и ход работы оболочкой уже не пишутся (RT-4113). Pure Fabrication — `projects/agent-kit/assets/hooks/git-guard-push-marks.sh:rt_push_ahead_running`, проверка живого набора стояла бы в трёх файлах; dropped: третья копия в охране |
| Terms | новых слов нет: «набор впереди» и «изменённая копия» определены в спеке `push-ahead-copy` |
| Input | от хоста: Edit, Write, NotebookEdit, MultiEdit, `mcp__webstorm__create_new_file` с путём внутри копии, вне её, игнорируемым и в записи наблюдений; номер набора живой, мёртвый, чужого процесса, без файла; отказывается только неигнорируемый путь внутри копии вне записи наблюдений под живым номером. Новые: SC-AK-2543…SC-AK-2544; `projects/agent-kit/tests/push-ahead-edit-guard.test.sh`. Записи ролей: законченное чтение, незаконченное, никакого. Новые: SC-AK-2545; `projects/agent-kit/tests/cause-steps.test.sh` |
| Bounds | строка охраны в таблице решений судит своё действие `edit_under_set`, которое ни одна строка не называет следующим ходом, а её ход не отказывает ни одна строка: новых цепочек нет, а если появятся — пункт в `docs/specs/agent-kit/decision-table/scenarios.md`; коды и строки набора впереди не меняются; передача сессии пишет как прежде; запись оболочкой здесь не судится; карта охраны пакета не трогается |
| Priority | надёжность над скоростью: лишний прогон набора стоит минуты, ложный отказ правки вне набора — работу |
| Budget | `projects/agent-kit/assets/hooks/push-ahead-edit-guard.sh` до 100 строк; `projects/agent-kit/assets/hooks/git-guard-push-marks.sh` плюс 14; `projects/agent-kit/assets/checks/plan-drift.mjs` плюс 6; `.claude/rt-kit/gate-map.sh` плюс 4; new code files: 1; new dependencies: 0 |

## Этапы

### 1. Охрана правки копии под набором

- **Steps:**
    1. Охрана пакета отказывает правку копии под живым набором, проверка живого набора одна на всех, сценарии держат это
       Check: `set -o pipefail; grep -q '^### SC-AK-2543 ' docs/specs/agent-kit/push-ahead-copy/scenarios.md && grep -q '^### SC-AK-2544 ' docs/specs/agent-kit/push-ahead-copy/scenarios.md && for t in Edit MultiEdit Write NotebookEdit create_new_file; do grep -q "^# rt-hook: PreToolUse .*$t" projects/agent-kit/assets/hooks/push-ahead-edit-guard.sh || exit 1; done && [ "$(grep -l 'rt_push_ahead_running' projects/agent-kit/assets/hooks/push-ahead-edit-guard.sh projects/agent-kit/assets/hooks/git-guard-push-ahead.sh projects/agent-kit/assets/hooks/handoff-write.sh | wc -l | tr -d ' ')" = 3 ] && [ "$(grep -l 'rt-push-ahead.pid' projects/agent-kit/assets/hooks/*.sh | wc -l | tr -d ' ')" = 1 ] && bash projects/agent-kit/tests/push-ahead-edit-guard.test.sh 2>&1 | tail -1` → /^гард правки под набором: [0-9]+ ok, 0 провалов$/
    2. Таблица решений несёт охрану, её строку с пробой и строку спеки
       Check: `set -o pipefail; node projects/agent-kit/assets/checks/decision-table.mjs --validate 2>&1 | tail -1 | grep -q 'problems 0$' && node projects/agent-kit/assets/checks/decision-table.mjs --coverage 2>&1 | tail -1 | grep -q '^deciding 42 of 42' && node projects/agent-kit/assets/checks/decision-table.mjs --walk 2>&1 | tail -1 | grep -q '^dead 0, unnamed 0$' && node projects/agent-kit/assets/checks/decision-table.mjs --chains 2>&1 | tail -1 | grep -q 'uncovered 0$' && grep -c '^| `push-ahead-edit-guard.sh` |' docs/specs/agent-kit/decision-table/spec.md` → = 1
    3. Счёт охран с правилом знает новую охрану
       Check: `set -o pipefail; grep -q 'push-ahead-edit-guard.sh' projects/agent-kit/tests/metric-events.test.sh && bash projects/agent-kit/tests/metric-events.test.sh 2>&1 | tail -1` → /^.*: [0-9]+ ok, 0 провалов$/
    4. Правило пакета о пуше во всех вариантах называет копию неизменной под набором, компаньон связывает статью с охраной
       Check: `[ "$(cat projects/agent-kit/assets/rules/git-workflow-push.github.md projects/agent-kit/assets/rules/git-workflow-push.gitlab.md projects/agent-kit/assets/rules/git-workflow-push.azure.md | grep -c 'The copy stays as the run ahead read it until the run ends')" = 3 ] && grep -c '^- \*\*The copy stays as the run ahead read it until the run ends, the task folder included\.\*\* — `\.claude/hooks/push-ahead-edit-guard\.sh:set_running`' .claude/skills/git-workflow-push/implementation.md` → = 1
    5. Раскладка несёт охрану и статью, раскладка чистая
       Check: `pnpm -s run agent-kit:check >/dev/null 2>&1 && grep -q '^# rt-hook: PreToolUse .*Edit' .claude/hooks/push-ahead-edit-guard.sh && grep -c 'The copy stays as the run ahead read it until the run ends' .claude/skills/git-workflow-push/SKILL.md` → = 1

### 2. Порядок чтения и набора

- **Steps:**
    1. Правило и паттерн цикла велят запускать набор на ответе роли и не трогать ход работы под ним
       Check: `[ "$(grep -c 'starts on the answer of its .qa-engineer.' .claude/skills/task-delivery-loop/SKILL.md)" = 1 ] && [ "$(grep -c 'the progress included' .claude/skills/task-delivery-loop/SKILL.md)" = 1 ] && [ "$(wc -l < .claude/skills/task-delivery-loop-run/SKILL.md)" -le 329 ] && grep -c 'qa-engineer. reads the diff first' .claude/skills/task-delivery-loop-run/SKILL.md` → = 1

### 3. Отказ называет идущее чтение

- **Steps:**
    1. Сверка итога отличает незаконченное чтение от пропущенного, сценарий держит это
       Check: `set -o pipefail; grep -q '^### SC-AK-2545 ' docs/specs/agent-kit/turn-guards/plan-read/plan-drift/scenarios.md && [ "$(VERBOSE=1 bash projects/agent-kit/tests/cause-steps.test.sh 2>&1 | grep -c '^  ok   SC-AK-2545')" -ge 2 ] && bash projects/agent-kit/tests/cause-steps.test.sh 2>&1 | tail -1` → /^причина на каждом шаге: [0-9]+ ok, 0 провалов$/

### 4. Текст коммита не будит охрану открытия PR

- **Steps:**
    1. Карта охраны читает вызов открытия PR только там, где стоит команда
       Check: `set -o pipefail; m() { bash -c '. .claude/rt-kit/defaults/gate-map.sh; . .claude/rt-kit/gate-map.sh; skill_for bash "$1" ""' _ "$1"; }; [ "$(m 'echo "docs: gh pr create in the body"' | grep -cx task-delivery-loop-run)" = 0 ] && grep -q 'commit message naming the opening' tools/tests/gate-map-loop.test.sh && grep -q 'opening in a subshell' tools/tests/gate-map-loop.test.sh && grep -q 'opening after an assignment' tools/tests/gate-map-loop.test.sh && grep -q 'a message that names it demands nothing' .claude/rt-kit/gate-map.sh && bash tools/tests/gate-map-loop.test.sh 2>&1 | tail -1` → /^gate-map-loop: [0-9]+ ok, 0 failures$/

### 5. План эпика

- **Steps:**
    1. План эпика отмечает RT-4113 влитой и даёт признак RT-4118
       Check: `awk '/^\| 4 .*RT-4113.*\| влито/{a++} /^- \*\*B \(RT-4118\):\*\*.*push-ahead-edit-guard\.test\.sh/{b++} END{print (a && b) ? "ok" : "red a=" a+0 " b=" b+0}' docs/plans/post-049-fixes.md` → `ok`

Проверки сегодня красные: набора `push-ahead-edit-guard.test.sh` и сценариев SC-AK-2543…SC-AK-2545 нет, таблица решений решает 41 из 41, счёт охран не знает новую, фраз правил нет, карта на текст коммита «… gh pr create in the body» печатает `task-delivery-loop-run`, план эпика `red a=0 b=0`. Номера сценариев — следующие четырёхзначные после наибольшего по всем веткам (2542): проверка спек читает номер до четырёх цифр, а `spec:next-id` сегодня отвечает пятизначным. Шаг 1.1 требует, чтобы файл номера набора знал один хук, а проверку живого набора читали три. Шаг 1.2 сверяет таблицу её же командами `--validate`, `--coverage`, `--walk` и `--chains` за доли секунды; весь набор таблицы идёт три минуты и стоит в наборе перед пушем. Шаг 1.5 соединяет раскладку `&&` со счётом статьи, иначе он зелёный до работы. Проба шага 4.1 в тексте в кавычках ставит слова после «create», потому что сегодняшний образец ловит только такое; открытие в скобке и после `&&` с присваиванием держат сценарии набора карты по их именам — проверка плана сама принимает такую пробу за вызов. Комментарий карты, который сегодня нарочно будит охрану на упоминание в `echo`, меняется вместе с образцом: по слову владельца «В RT-4118» лишний отказ и чтение дороже. Паттерн цикла стоит на пределе 329 строк, поэтому новая фраза ложится внутрь абзаца. Тексты проверяются ещё `node tools/check-file-size.mjs` после `pnpm run agent-kit:sync`, `node tools/check-doc-paths.mjs` и `node tools/check-specs.mjs`.
