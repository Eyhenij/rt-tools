# План

**Task:** RT-4094 · **Branch:** RT-4094-tree-checks-no-leaks
**Описание фичи:** не нужно — задача правит проверки дерева, их сценарии и правило цикла задач; приложения и кит не меняются
**Behaviour:** changes
**Причина:** проверки дерева молчат о трёх промахах — правке комментария в скрипте шага снимков, переменных набора в сценариях и таблице роли в теле PR, — а правило цикла задач стоит на пределе строк; находки об этом лежат текстом (`docs/plans/ci-reuse-runner-work-findings.md`, находки #6, #12–#14 по таблице разбора) — слово владельца «мы должны полагаться в основном на скрипты и линтеры»

## Points

- **A:** в задачах RT-4075…RT-4077 правка комментария в `tools/visual/*.mjs` сняла весь набор историй;
  сценарий команды затронутого унаследовал `RT_AFFECTED_BASE` набора и покраснел под ним; проверка текстов
  запретила слово в таблице роли, которую правило велит брать дословно; `task-delivery-loop-run` — 329 строк
  из 330, перенос одной строки дал красный набор.
- **This task reaches:** правка только комментариев скрипта шага не снимает набор историй; сценарии дерева не
  видят переменных набора; таблицы ролей в «Точках» и «Цели» тела PR проверка текстов не судит; правило цикла
  задач стоит с запасом строк.
- **Sign:** сценарии SC-UKV-2240, SC-UKV-2241 и SC-AK-2547 зелёные на ветке; живая проверка — те же наборы против
  кода ветки RT-4093 дают провалы, вывод записан в ходе работы и в PR; `check-file-size` проходит. Видят
  исполнитель и роли.
- **Milestone G of the epic:** из 17 находок 13 закрыты проверкой со сценарием, 2 — частично, 2 — текстом; эта
  задача закрывает #6, #12, #13 проверкой и #14 разделением правила, последней задачей эпика.
- **Metric:** строк в `.claude/skills/task-delivery-loop-run/SKILL.md` — было 329 при пределе 330, цель не больше
  230; судит `wc -l` на ветке.

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | `tools/visual/affected-stories.mjs:judge` вызовы не меняются — правка скрипта шага снимков, все строки которой — комментарии или пустые, набор историй не снимает; `projects/agent-kit/assets/checks/check-prose-style.mjs:proseLines` — строки таблицы под заголовком «Точки», «Цель», «Points» или «Goal» не судятся: это слова роли, которые тело PR берёт дословно; `tools/tests/lib.sh` — снимает переменные, которые набор задаёт командам: `RT_AFFECTED_BASE`, `RT_AFFECTED_HEAD`, `RT_SUITES_BASE` |
| Dependencies | `affected-stories.mjs` берёт строки правки своим `linesOf`, как для строки версии; `check-prose-style.mjs` новых импортов не берёт; `tools/tests/lib.sh` читается каждым набором `tools/tests/`; сценарий SC-UKV-2241 читает `tools/test-affected.mjs` как текст и сверяет имена переменных с `lib.sh`; сети нет |
| Coupling | `tools/visual/affected-stories.mjs` исходящие 1 → 1; `projects/agent-kit/assets/checks/check-prose-style.mjs` исходящие 1 → 1; циклов нет; импортов мимо входа нет |
| Patterns | паттерна нет: условие в уже стоящей функции `judge`, одна ветка в уже стоящем обходе `proseLines` и одна строка снятия переменных в `lib.sh` |
| Terms | новых слов нет: «скрипт шага», «набор историй», «таблица роли» стоят в спеках `docs/specs/ui-kit-v2/snapshots/` и `docs/specs/agent-kit/prose-guard/` |
| Input | из правки ветки, текста тела PR и окружения набора. Правка `tools/visual/<скрипт>.mjs` или `tools/shot/<скрипт>.mjs`, где каждая строка `+`/`-` — комментарий `//`, `/*`, `*`, `*/` или пустая, — не снимает набор; та же правка с одной строкой кода — снимает, как раньше; новый или удалённый скрипт — как раньше (SC-UKV-2240, `tools/tests/affected-stories.test.sh`). Текст с заголовком «## Точки» или «## Цель» и таблицей под ним — строки таблицы не судятся, текст ниже таблицы в том же разделе судится; таблица под другим заголовком судится, как раньше; заголовок «## Points» и «## Goal» — так же (SC-AK-2547, `projects/agent-kit/tests/check-prose-style.test.sh`). Набор `tools/tests/` под экспортом `RT_AFFECTED_BASE=bogus` видит переменную пустой; каждое имя `RT_…`, которое `tools/test-affected.mjs` кладёт в окружение команд, стоит в строке `unset` у `lib.sh` (SC-UKV-2241, `tools/tests/suite-env.test.sh`). новые: SC-UKV-2240, SC-UKV-2241, SC-AK-2547 |
| Bounds | выход и строки отказа `affected-stories.mjs` не меняются; узоры слога и словаря проверки текстов не меняются; переменные хука в `lib.sh` снимаются, как раньше; копия `tools/check-prose-style.mjs` правится только раскладкой; закрытие, набор, отправка, PR и шаги после слияния переносятся из `task-delivery-loop-run` в новый текст паттерна `.claude/skills/task-delivery-loop-ship/SKILL.md` без правки слов; сети нет |
| Priority | ложный отказ дороже пропуска: правка с одной строкой кода снимает набор, даже если остальные строки — комментарии; таблицу роли проверка не судит только под заголовками разделов ролей, а не любую таблицу; простота выше охвата: правило цикла делится по шагам, без нового механизма |
| Budget | `tools/visual/affected-stories.mjs` плюс 8; `projects/agent-kit/assets/checks/check-prose-style.mjs` плюс 14; `tools/tests/lib.sh` плюс 4; `.claude/skills/task-delivery-loop-run/SKILL.md` сокращается до 230 строк; новых файлов кода: 0 — набор сценариев и текст паттерна не считаются; новых зависимостей: 0 |

## Task footprint

| What | Where |
| --- | --- |
| Скрипт шага снимков (правится) | `tools/visual/affected-stories.mjs`, `tools/tests/affected-stories.test.sh` |
| Окружение сценариев (правится) | `tools/tests/lib.sh`, `tools/tests/suite-env.test.sh` |
| Проверка текстов (правится) | `projects/agent-kit/assets/checks/check-prose-style.mjs`, `projects/agent-kit/tests/check-prose-style.test.sh` |
| Правило цикла (правится) | `.claude/skills/task-delivery-loop-run/SKILL.md`, `.claude/skills/task-delivery-loop-ship/SKILL.md`, `.claude/skills/task-delivery-loop/SKILL.md`, `.claude/skills/task-delivery-loop/pitfalls.md`, `CLAUDE.md` |
| Спеки сценариев (правится) | `docs/specs/ui-kit-v2/snapshots/scenarios.md` — SC-UKV-2240, SC-UKV-2241; `docs/specs/agent-kit/prose-guard/scenarios.md` — SC-AK-2547 |
| Разложенные копии (правится раскладкой) | `tools/check-prose-style.mjs` |
| Эпик (правится) | `docs/plans/review-findings-to-checks.md`, `docs/plans/review-findings-to-checks-findings.md` |

## Stages

### 1. Скрипты дерева

- **Steps:**
    1. Правка только комментариев скрипта шага снимков не снимает набор историй
       Check: `set -o pipefail; grep -q 'SC-UKV-2240' tools/tests/affected-stories.test.sh && bash tools/tests/affected-stories.test.sh | tail -1` → /: (10[8-9]|1[1-9][0-9]) ok, 0 failures$/
    2. Сценарии дерева не видят переменных, которые набор задаёт командам
       Check: `set -o pipefail; grep -q 'SC-UKV-2241' tools/tests/suite-env.test.sh && bash tools/tests/suite-env.test.sh | tail -1` → /: ([3-9]|[1-9][0-9]) ok, 0 failures$/
    3. Таблица роли под «Точками» и «Целью» не судится проверкой текстов
       Check: `set -o pipefail; grep -q 'SC-AK-2547' projects/agent-kit/tests/check-prose-style.test.sh && bash projects/agent-kit/tests/check-prose-style.test.sh | tail -1` → /: (3[4-9]|[4-9][0-9]) ok, 0 провалов$/
- **Readiness sign:** каждый из трёх промахов назван сценарием, который падает на коде до задачи.
- **Verified by:** наборы дерева и пакета.

### 2. Правило цикла задач

- **Steps:**
    1. Закрытие, набор и PR стоят в паттерне `task-delivery-loop-ship`, правило цикла — с запасом строк
       Check: `set -o pipefail; test -f .claude/skills/task-delivery-loop-ship/SKILL.md && node tools/check-file-size.mjs >/dev/null && wc -l < .claude/skills/task-delivery-loop-run/SKILL.md | tr -d ' '` → /^(1[0-9][0-9]|2[0-2][0-9]|230)$/
    2. Правило цикла называет новый паттерн
       Check: `grep -c 'task-delivery-loop-ship' .claude/skills/task-delivery-loop/SKILL.md` → = 1
- **Readiness sign:** паттерн найден по правилу, оба текста под пределом.
- **Verified by:** проверки шагов.

### 3. Эпик, спеки и раскладка

- **Steps:**
    1. Находки ревью правил RT-4092 и RT-4093 стоят в файле находок эпика
       Check: `grep -c '^## RT-409[23]' docs/plans/review-findings-to-checks-findings.md` → = 2
    2. Строка RT-4092 в плане эпика отмечена влитой
       Check: `grep -cE 'RT-4092 .*\| *влита *\|$' docs/plans/review-findings-to-checks.md` → = 1
    3. Три сценария стоят в спеках, закоммиченных до проверки
       Check: `set -o pipefail; git grep -hoE '### SC-(AK-2547|UKV-224[01])' -- docs/specs | sort -u | wc -l` → = 3
    4. Копии разложены и аудит раскладки зелёный
       Check: `pnpm run agent-kit:check` → exit 0
- **Readiness sign:** хвосты эпика закрыты, спеки называют каждый новый сценарий, копии совпадают с пакетом.
- **Verified by:** проверки шагов.

## What counts as done

- Все шаги совпали по `step N.M`.
- Сценарии SC-UKV-2240, SC-UKV-2241 и SC-AK-2547 стоят в спеках и в наборах, наборы зелёные.
- Живая проверка: новые случаи против кода ветки RT-4093 дают провалы; вывод записан в ходе работы и в PR.
  Шаг её не меряет: шаги судят ветку, а «красное до» — код родителя.
- `pnpm run agent-kit:check` зелёный после раскладки.
