# План

**Task:** RT-4127 · **Branch:** RT-4127-refusal-texts-precise
**Behaviour:** unchanged — отказы проверки и охраны пакета правил, кода приложений нет: «Задачей в этот эпик»
**Причина:** отказ сверки итога один на четыре разных случая и печатает шаблон формы, а отказ охраны слога показывает путь временного файла, и на Linux охрана молча пропускает всё — исполнитель делает не тот ход, и чтение роли или вызов повторяется — `docs/archive/RT-4124-progress-lines-reread.md`, обзор правил `skill-curator` после RT-4124, слово владельца «Задачей в этот эпик»

## Точки

- **A:** на RT-4124 роль прочла дифф через конвейер, а отказ «роль не сверила итог с планом» с шаблоном ответа приняли за ошибку формы: одно лишнее чтение `qa-engineer`. Отказ охраны слога показал путь `/var/folders/…/T/prose.XXXX:25`: `mktemp -t prose` без `X` в шаблоне, а на busybox и GNU он падает, и охрана пропускает всё.
- **Эта задача доводит до:** отказ сверки начинается прежним «роль не сверила итог с планом» и называет свой ход для каждого случая (ниже); отказ охраны слога называет «line N of the new text», а временный файл создаётся переносимо.
- **Признак:** проверки этапов 1–3; сегодня сценариев SC-AK-2547…SC-AK-2550 нет.
- **Веха G эпика:** эпик влит, пакет выпущен, разложенная копия несёт правку.
- **Метрика:** чтения `plan-diff-read` ролью `qa-engineer` не голой командой на ветку, вниз; база RT-4124 = 2 (`| grep` и `| grep … ; cat`). Гипотеза: на трёх задачах после выпуска пакета — 0 повторных чтений после отказа. Команда: та же, что в плане RT-4124, с `test(...) | not` вместо `test(...)` и `plan-diff-read` в выборке.

## След задачи

| Что | Где |
| --- | --- |
| Проверка сверки итога, источник (правится) | `projects/agent-kit/assets/checks/plan-drift.mjs` |
| Проверка сверки итога, раскладка (правится) | `tools/plan-drift.mjs` |
| Сценарии сверки (правится) | `projects/agent-kit/tests/cause-steps.test.sh` |
| Сценарии плана и ветки | `projects/agent-kit/tests/plan-drift.test.sh` |
| Спека сверки (правится) | `docs/specs/agent-kit/turn-guards/plan-read/plan-drift/scenarios.md` |
| Привязка спеки сверки (правится) | `docs/specs/agent-kit/turn-guards/plan-read/plan-drift/implementation.md` |
| Охрана слога, источник (правится) | `projects/agent-kit/assets/hooks/prose-style-guard.sh` |
| Охрана слога, раскладка (правится) | `.claude/hooks/prose-style-guard.sh` |
| Сценарии охраны слога (правится) | `projects/agent-kit/tests/prose-style-guard.test.sh` |
| Спека охраны слога (правится) | `docs/specs/agent-kit/prose-guard/scenarios.md` |
| Привязка спеки охраны слога (правится) | `docs/specs/agent-kit/prose-guard/implementation.md` |
| Таблица решений | `projects/agent-kit/assets/checks/decision-table.json` |
| План эпика (правится) | `docs/plans/post-049-fixes.md` |

## Решение

| Part | What is chosen |
| --- | --- |
| Modules | `projects/agent-kit/assets/checks/plan-drift.mjs:diffProofFault` — решает, засчитано ли чтение `qa-engineer`, и называет ход отказа. Порядок разбора: последняя законченная запись с последней строкой `PLAN-DIFF`; её `D` или `H` не текущие — «сверен прежний дифф или план: коммит после чтения его сдвинул, читать заново»; текущие, а голой командой прочитаны не все части — «прочитаны не все части, `--part N` для недостающих»; текущие, а голых чтений текущего диффа нет — «чтение не голой командой: приставка, конвейер, перенаправление и аргументы кроме `--part N` не засчитываются»; иначе — прежний шаблон формы. `projects/agent-kit/assets/hooks/prose-style-guard.sh` — временный файл `mktemp "${TMPDIR:-/tmp}/prose.XXXXXX"`, из строк находок срезается ровно `"$tmp:"`, на его месте «line N of the new text» |
| Dependencies | `diffProofFault` получает записи ролей аргументом, без диска; охрана слога зовёт ту же проверку слога и `decide.sh`, новых импортов нет |
| Coupling | `projects/agent-kit/assets/checks/plan-drift.mjs` исходящие 0 → 0; `projects/agent-kit/assets/hooks/prose-style-guard.sh` исходящие 4 → 4; циклов нет |
| Patterns | паттерна нет: четыре ветки отказа в одной функции, отдельная таблица на четыре строки длиннее самих веток |
| Terms | новых слов нет: чтение, дифф, отпечаток, часть, голая команда уже в ходу правил |
| Input | записи `qa-engineer`: законченная с `PLAN-DIFF` прежнего `D`; с текущим `D` и чтением через конвейер (форма RT-4124); с текущим `D` и голым чтением одной части из двух; без строки `PLAN-DIFF` — шаблон. Команда записи документа с находкой слога — строка «line N», без пути. Новые: SC-AK-2547…SC-AK-2550; SC-AK-2168, SC-AK-2272 и SC-AK-2545 как образцы; `projects/agent-kit/tests/cause-steps.test.sh`, `projects/agent-kit/tests/prose-style-guard.test.sh`, `projects/agent-kit/tests/plan-drift.test.sh` |
| Bounds | засчитанное чтение не меняется: голая команда, все части, `PLAN-DIFF … match`; сигнал — только последняя строка ответа; каждый отказ начинается прежним «роль не сверила итог с планом», SC-AK-2168 держит его; незаконченная запись прежнего диффа остаётся пропущенным чтением (SC-AK-2545); текст отказа охраны слога в таблице решений не меняется — меняется только факт `{found}` |
| Priority | точность хода в отказе важнее краткости: неверно понятый отказ стоит чтения роли |
| Budget | `projects/agent-kit/assets/checks/plan-drift.mjs` плюс 16; `projects/agent-kit/assets/hooks/prose-style-guard.sh` плюс 4; new code files: 0; new dependencies: 0 |

## Этапы

### 1. Отказ сверки итога

- **Steps:**
    1. Отказ сверки называет прежний дифф, недостающие части и чтение не голой командой своими ходами, сценарии SC-AK-2547 и SC-AK-2548 держат тексты отказов
       Check: `set -o pipefail; [ "$(grep -c 'SC-AK-2547' projects/agent-kit/tests/cause-steps.test.sh)" -ge 1 ] && [ "$(grep -c 'SC-AK-2548' projects/agent-kit/tests/cause-steps.test.sh)" -ge 1 ] && bash projects/agent-kit/tests/plan-drift.test.sh 2>&1 | tail -1 | grep -q ' 0 провалов$' && bash projects/agent-kit/tests/cause-steps.test.sh 2>&1 | tail -1` → / 0 провалов$/
    2. Спека сверки описывает SC-AK-2547 и SC-AK-2548, привязка называет их
       Check: `[ "$(grep -c '^### SC-AK-254[78] ' docs/specs/agent-kit/turn-guards/plan-read/plan-drift/scenarios.md)" = 2 ] && grep -c 'SC-AK-2547.*SC-AK-2548' docs/specs/agent-kit/turn-guards/plan-read/plan-drift/implementation.md` → = 1

### 2. Отказ охраны слога

- **Steps:**
    1. Временный файл охраны создаётся переносимо, строка находки — «line N of the new text» без пути, сценарии SC-AK-2549 и SC-AK-2550 держат это
       Check: `set -o pipefail; [ "$(grep -c 'SC-AK-2549' projects/agent-kit/tests/prose-style-guard.test.sh)" -ge 1 ] && [ "$(grep -c 'SC-AK-2550' projects/agent-kit/tests/prose-style-guard.test.sh)" -ge 1 ] && bash projects/agent-kit/tests/prose-style-guard.test.sh 2>&1 | tail -1` → / 0 провалов$/
    2. Спека охраны слога описывает SC-AK-2549 и SC-AK-2550, привязка называет их
       Check: `[ "$(grep -c '^### SC-AK-25\(49\|50\) ' docs/specs/agent-kit/prose-guard/scenarios.md)" = 2 ] && grep -c 'SC-AK-2549.*SC-AK-2550' docs/specs/agent-kit/prose-guard/implementation.md` → = 1

### 3. Раскладка и план эпика

- **Steps:**
    1. Раскладка несёт обе правки
       Check: `pnpm -s run agent-kit:check >/dev/null 2>&1 && [ "$(grep -c 'prose.XXXXXX' .claude/hooks/prose-style-guard.sh)" = 1 ] && grep -c 'SC-AK-2547' docs/specs/agent-kit/turn-guards/plan-read/plan-drift/scenarios.md` → = 1
    2. План эпика отмечает RT-4124 влитой, ставит RT-4127 в состав, порядок и источники и даёт её признак
       Check: `awk '/^\| 6 .*RT-4124.*\| влито/{a++} /^\| 7 .*RT-4127/{b++} /^- \*\*B \(RT-4127\):\*\*/{c++} /Порядок:.*RT-4124, RT-4127/{d++} /RT-4127 — находки обзора/{e++} END{print (a && b && c && d && e) ? "ok" : "red row6=" a+0 " row7=" b+0 " B=" c+0 " order=" d+0 " source=" e+0}' docs/plans/post-049-fixes.md` → `ok`

## Чего задача не делает

- Не меняет, какое чтение засчитано: голая команда остаётся единственной.
- Не добавляет подсказку об инструменте правки в отказ охраны слога и статью в правило `doc-style`: правило уже говорит «A tree file is edited by the edit tool, not shell», а подсказка потребовала бы нового факта и строки таблицы решений ради одного случая.
- Не отделяет старую редакцию внутри скрипта от новой: тело скрипта не говорит, где какая.
