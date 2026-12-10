# План

**Task:** RT-4127 · **Branch:** RT-4127-refusal-texts-precise
**Behaviour:** unchanged — отказы проверки и охраны пакета правил, кода приложений нет: «Задачей в этот эпик»
**Причина:** отказ сверки итога один на три разных случая и печатает шаблон формы, а отказ охраны слога для скрипта не называет инструмент правки и показывает путь временного файла — исполнитель делает не тот ход, и чтение роли или вызов повторяется — `docs/archive/RT-4124-progress-lines-reread.md`, обзор правил `skill-curator` после RT-4124, слово владельца «Задачей в этот эпик»

## Точки

- **A:** на RT-4124 роль прочла дифф через конвейер, а отказ «роль не сверила итог с планом» с шаблоном ответа приняли за ошибку формы: одно лишнее чтение `qa-engineer`. Охрана слога отказала два вызова скрипта по старым словам и показала путь временного файла.
- **Эта задача доводит до:** отказ сверки называет свой ход — роль не читала (шаблон), ответ сверил прежний дифф или план (читать заново после коммита), ответ назвал текущий дифф без чтения голой командой (конвейер и аргументы не считаются). Отказ охраны слога на скрипте с heredoc называет инструмент правки, а строку находки — «line N».
- **Признак:** проверки этапов 1–3; сегодня сценариев SC-AK-2547…SC-AK-2550 нет.
- **Веха G эпика:** эпик влит, пакет выпущен, разложенная копия несёт правку.
- **Метрика:** лишние чтения `qa-engineer` из-за неверно понятого отказа сверки, вниз: база RT-4124 = 1, цель 0 на следующих задачах; счёт — журнал роли, вызовы `plan-diff-read` с конвейером перед отказом.

## След задачи

| Что | Где |
| --- | --- |
| Проверка сверки итога, источник (правится) | `projects/agent-kit/assets/checks/plan-drift.mjs` |
| Проверка сверки итога, раскладка (правится) | `tools/plan-drift.mjs` |
| Сценарии сверки (правится) | `projects/agent-kit/tests/cause-steps.test.sh` |
| Спека сверки (правится) | `docs/specs/agent-kit/turn-guards/plan-read/plan-drift/scenarios.md` |
| Охрана слога, источник (правится) | `projects/agent-kit/assets/hooks/prose-style-guard.sh` |
| Охрана слога, раскладка (правится) | `.claude/hooks/prose-style-guard.sh` |
| Сценарии охраны слога (правится) | `projects/agent-kit/tests/prose-style-guard.test.sh` |
| Спека охраны слога (правится) | `docs/specs/agent-kit/prose-guard/scenarios.md` |
| План эпика (правится) | `docs/plans/post-049-fixes.md` |

## Решение

| Part | What is chosen |
| --- | --- |
| Modules | `projects/agent-kit/assets/checks/plan-drift.mjs:diffProofFault` — решает, засчитано ли чтение `qa-engineer`, и называет ход отказа; в `projects/agent-kit/assets/hooks/prose-style-guard.sh` правится только хвост, который собирает строки находок |
| Dependencies | `diffProofFault` получает записи ролей аргументом, без диска; охрана слога зовёт ту же проверку слога, новых импортов нет |
| Coupling | `projects/agent-kit/assets/checks/plan-drift.mjs` исходящие 0 → 0; `projects/agent-kit/assets/hooks/prose-style-guard.sh` исходящие 4 → 4; циклов нет |
| Patterns | паттерна нет: три ветки отказа в одной функции, отдельная таблица на три строки длиннее самих веток |
| Terms | новых слов нет: чтение, дифф, отпечаток, конвейер уже в ходу правил |
| Input | записи `qa-engineer`: законченная с ответом о прежнем `D`, законченная с текущим `D` без голого чтения, без ответа — отказ шаблоном; команда Bash со скриптом в heredoc и находкой слога. Новые: SC-AK-2547…SC-AK-2550; SC-AK-2272 как образец; `projects/agent-kit/tests/cause-steps.test.sh`, `projects/agent-kit/tests/prose-style-guard.test.sh` |
| Bounds | засчитанное чтение не меняется: голая команда, все части, `PLAN-DIFF … match`; охрана слога судит тот же текст и отказывает те же правки |
| Priority | точность хода в отказе важнее краткости: неверно понятый отказ стоит чтения роли |
| Budget | `projects/agent-kit/assets/checks/plan-drift.mjs` плюс 12; `projects/agent-kit/assets/hooks/prose-style-guard.sh` плюс 6; new code files: 0; new dependencies: 0 |

## Этапы

### 1. Отказ сверки итога

- **Steps:**
    1. Отказ сверки называет прежний дифф и чтение не голой командой своими ходами, сценарии SC-AK-2547 и SC-AK-2548 держат это
       Check: `set -o pipefail; [ "$(grep -c 'SC-AK-2547\|SC-AK-2548' projects/agent-kit/tests/cause-steps.test.sh)" -ge 2 ] && bash projects/agent-kit/tests/cause-steps.test.sh 2>&1 | tail -1` → / 0 провалов$/
    2. Спека сверки описывает SC-AK-2547 и SC-AK-2548
       Check: `grep -c '^### SC-AK-254[78] ' docs/specs/agent-kit/turn-guards/plan-read/plan-drift/scenarios.md` → = 2

### 2. Отказ охраны слога

- **Steps:**
    1. Отказ на скрипте с heredoc называет инструмент правки, строка находки — «line N», сценарии SC-AK-2549 и SC-AK-2550 держат это
       Check: `set -o pipefail; [ "$(grep -c 'SC-AK-2549\|SC-AK-2550' projects/agent-kit/tests/prose-style-guard.test.sh)" -ge 2 ] && bash projects/agent-kit/tests/prose-style-guard.test.sh 2>&1 | tail -1` → / 0 провалов$/
    2. Спека охраны слога описывает SC-AK-2549 и SC-AK-2550
       Check: `grep -c '^### SC-AK-25\(49\|50\) ' docs/specs/agent-kit/prose-guard/scenarios.md` → = 2

### 3. Раскладка и план эпика

- **Steps:**
    1. Раскладка несёт обе правки
       Check: `pnpm -s run agent-kit:check >/dev/null 2>&1 && grep -c 'коммит после чтения' tools/plan-drift.mjs` → = 1
    2. План эпика отмечает RT-4124 влитой, ставит RT-4127 в состав, порядок и источники и даёт её признак
       Check: `awk '/^\| 6 .*RT-4124.*\| влито/{a++} /^\| 7 .*RT-4127/{b++} /^- \*\*B \(RT-4127\):\*\*/{c++} /Порядок:.*RT-4124, RT-4127/{d++} /RT-4127 — находки обзора/{e++} END{print (a && b && c && d && e) ? "ok" : "red " a+0 b+0 c+0 d+0 e+0}' docs/plans/post-049-fixes.md` → `ok`

## Чего задача не делает

- Не меняет, какое чтение засчитано: голая команда остаётся единственной.
- Не добавляет статью в правило `doc-style`: она уже есть.
