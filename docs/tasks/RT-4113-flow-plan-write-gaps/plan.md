# План

**Task:** RT-4113 · **Branch:** RT-4113-flow-plan-write-gaps
**Путь:** полный · правило хода работы в источнике пакета, карта охраны дерева и план эпика
**Behaviour:** unchanged — текст пакета правил и карта охраны, кода приложений нет: «заведи новый эпик с доработками»
**Причина:** правило хода работы в пакете молчит о записи плана только инструментом правки, о том, кто кладёт файл плана для окна, и о привязке проверки текста к разделу, а открытие PR не требует паттерна с образцом тела; исполнитель узнаёт это отказами охраны и лишними редакциями плана — `docs/plans/post-049-fixes.md`, RT-4113

## Точки

- **A:** правило `task-flow-plan` не говорит, что план и ход работы пишутся только инструментом правки, кто кладёт файл плана для окна и что проверка правки текста привязывает фразу к разделу; `gh pr create` не требует паттерна `task-delivery-loop-run`. Исполнитель узнаёт это отказами: пять отказов записи оболочкой за сессию, два отказа открытия PR на RT-4106, две лишние редакции плана на RT-4107.
- **Эта задача доводит до:** правило говорит все три вещи до записи плана, а открытие PR приходит с паттерном образца тела.
- **Признак:** `grep -c -e 'written by the edit tool, never by a shell command' -e 'its refusal lays the file' -e 'ties its phrase to its section' .claude/skills/task-flow-plan/SKILL.md` → 3; сегодня 0. Карта охраны на вызов `/opt/homebrew/bin/gh pr create` печатает `task-delivery-loop-run`; сегодня нет.

## След задачи

| Что | Где |
| --- | --- |
| Правило хода работы, источник (правится) | `projects/agent-kit/assets/rules/task-flow-plan.md` |
| Правило хода работы, раскладка (правится) | `.claude/skills/task-flow-plan/SKILL.md` |
| Компаньон правила (правится) | `.claude/skills/task-flow-plan/implementation.md` |
| Карта охраны дерева (правится) | `.claude/rt-kit/gate-map.sh` |
| Сценарии карты охраны (правится) | `tools/tests/gate-map-loop.test.sh` |
| План эпика (правится) | `docs/plans/post-049-fixes.md` |

## Решение

Решения нет: правятся тексты правила и компаньона, строка образца в ветви `case` карты охраны, один сценарий и строки плана эпика; новых файлов кода, функций и экспортов нет.

## Этапы

### 1. Статьи правила хода работы

- **Steps:**
    1. Источник правила называет запись инструментом правки, файл плана от отказа окна и проверку текста по разделу
       Check: `awk '/^- \*\*/{b=$0} /written by the edit tool, never by a shell command/{w++} /its refusal lays the file/ && b ~ /side panel/{f++} /ties its phrase to its section/ && b ~ /Every step of the plan carries a check/{s++} END{print (w==1 && f==1 && s==1) ? "ok" : "red w=" w+0 " f=" f+0 " s=" s+0}' projects/agent-kit/assets/rules/task-flow-plan.md` → `ok`
    2. Компаньон связывает новую статью с охраной записи
       Check: `grep -c '^- \*\*The plan and the progress are written by the edit tool, never by a shell command\.\*\* — `tools/flow-guard.mjs:shellGuards`' .claude/skills/task-flow-plan/implementation.md` → = 1
    3. Разложенная копия несёт те же статьи, раскладка чистая
       Check: `pnpm -s run agent-kit:check >/dev/null 2>&1 && awk '/^- \*\*/{b=$0} /written by the edit tool, never by a shell command/{w++} /its refusal lays the file/ && b ~ /side panel/{f++} /ties its phrase to its section/ && b ~ /Every step of the plan carries a check/{s++} END{print (w==1 && f==1 && s==1) ? "ok" : "red w=" w+0 " f=" f+0 " s=" s+0}' .claude/skills/task-flow-plan/SKILL.md` → `ok`

### 2. Открытие PR требует паттерн цикла

- **Steps:**
    1. Карта охраны на `gh pr create` требует `task-delivery-loop-run`, сценарий держит это
       Check: `set -o pipefail; m() { bash -c '. .claude/rt-kit/defaults/gate-map.sh; . .claude/rt-kit/gate-map.sh; skill_for bash "$1" ""' _ "$1"; }; [ "$(m 'GH_TOKEN="$(cat f)" /opt/homebrew/bin/gh pr create --base x' | grep -cx task-delivery-loop-run)" = 1 ] && [ "$(m 'git push -u origin x' | grep -cx task-delivery-loop-run)" = 0 ] && grep -q 'pr create.*task-delivery-loop-run' tools/tests/gate-map-loop.test.sh && bash tools/tests/gate-map-loop.test.sh 2>&1 | tail -1` → /^gate-map-loop: [0-9]+ ok, 0 failures$/

### 3. План эпика

- **Steps:**
    1. План эпика отмечает RT-4108 влитой, знает RT-4118 и признак RT-4113
       Check: `awk '/^\| 3 .*RT-4108.*\| влито/{a++} /^\| 5 .*RT-4118/{b++} /Порядок: RT-4106, RT-4107, RT-4108, RT-4113, RT-4118\./{o++} /^- \*\*B \(RT-4118\):\*\*.*живой меткой набора/{q++} /^- \*\*B \(RT-4113\):\*\*.*ties its phrase to its section/{s++} END{print (a && b && o && q && s) ? "ok" : "red a=" a+0 " b=" b+0 " o=" o+0 " q=" q+0 " s=" s+0}' docs/plans/post-049-fixes.md` → `ok`

Проверки сегодня красные: `red w=0 f=0 s=0` дважды, счёт компаньона 0, карта охраны не печатает `task-delivery-loop-run`, план эпика `red a=0 b=0 o=0 q=0 s=0`. Жирные фразы двух прежних статей не меняются: строки компаньона о них остаются верными, а новая статья получает свою строку. Проверка шага 1.3 соединяет раскладку `&&` со счётом статей, иначе она зелёная до работы. Шаг 2.1 кормит карту той формой, которой паттерн открывает PR, — полным путём с токеном, — требует, чтобы `git push` паттерна не получил, и судит сценарий по имени, а не по общему счёту: вывод карты красный сегодня, а сценарий держит его дальше. Признак RT-4118 в плане эпика берётся с её карточки: «под живой меткой набора отказана охраной». Тексты проверяются ещё `node tools/check-file-size.mjs` после `pnpm run agent-kit:sync`, `node tools/check-doc-paths.mjs` и `node tools/check-specs.mjs`, который держит связь статьи правила со строкой компаньона.
