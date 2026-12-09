# План

**Task:** RT-4094 · **Branch:** RT-4094-tree-checks-no-leaks
**Описание фичи:** не нужно — задача правит проверки дерева, проверку текстов пакета, их сценарии и правило цикла задач; приложения и кит не меняются
**Behaviour:** changes
**Причина:** проверки дерева молчат о трёх промахах — правке комментария в скрипте шага снимков, переменных набора в сценариях и таблице роли в теле PR, — а правило цикла задач стоит на пределе строк; находки об этом лежат текстом (`docs/plans/ci-reuse-runner-work-findings.md`, находки #6, #12–#14 по таблице разбора) — слово владельца «мы должны полагаться в основном на скрипты и линтеры»

## Points

- **A:** в задачах RT-4075…RT-4077 правка комментария в `tools/visual/*.mjs` сняла весь набор историй;
  сценарий команды затронутого унаследовал `RT_AFFECTED_BASE` набора и покраснел под ним; проверка текстов
  запретила слово в таблице роли, которую правило велит брать дословно; `task-delivery-loop-run` — 329 строк
  из 330, перенос одной строки дал красный набор.
- **This task reaches:** правка только комментариев скрипта шага не снимает набор историй; сценарии дерева не
  видят переменных, которые набор задаёт командам; таблицы ролей в «Точках» и «Цели» тела PR проверка текстов не
  судит; правило цикла задач стоит с запасом строк.
- **Sign:** сценарии SC-UKV-2240, SC-UKV-2241 и SC-AK-2547 зелёные на ветке; пороги шагов выше числа случаев на
  коде до задачи (106, 31 и 0), поэтому старый код шаг не проходит; живая проверка — те же наборы против кода
  ветки RT-4093 дают провалы, команда и вывод записаны в ходе работы и в PR. Видят исполнитель и роли.
- **Milestone G of the epic:** таблица 17 находок в плане эпика — у каждой строки сценарий или строка текста.
  Счёт по задачам: RT-4092 — 7 проверкой (#4, #7–#11, #15); RT-4093 — 4 проверкой (#1, #2, #3, #5) и 2 текстом
  (#16, #17); эта задача — 3 проверкой (#6, #12, #13) и 1 разделением правила (#14). Итого 14 проверкой, 1
  разделением, 2 текстом; строка G плана эпика переписывается на этот счёт: «13 проверкой, 2 частично» не сошлось
  с работой задач.
- **Metric:** строк в `.claude/skills/task-delivery-loop-run/SKILL.md` — было 329 при пределе 330, цель от 180 до
  230: разделы закрытия, набора, PR и после слияния (строки 197–329) уходят в новый паттерн, нижняя граница
  ловит выпавший текст; судит `wc -l` на ветке.

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | `tools/visual/affected-stories.mjs:judge` вызовы не меняются — правка скрипта шага снимков, все строки которой — комментарии или пустые, набор историй не снимает; `projects/agent-kit/assets/checks/check-prose-style.mjs:proseLines` — строки таблицы, идущей сразу под заголовком второго уровня из списка разделов ролей, не судятся: это слова роли, которые тело PR берёт дословно; список — ключ `prose.roleSections` настройки дерева, по умолчанию «Точки», «Цель», «Points», «Goal»; `tools/tests/lib.sh` — снимает переменные, которые бегун набора `tools/test-affected.mjs` задаёт командам: `RT_AFFECTED_BASE`, `RT_AFFECTED_HEAD`, `RT_SUITES_BASE` |
| Dependencies | `affected-stories.mjs` берёт строки правки своим `linesOf`, как для строки версии; `check-prose-style.mjs` читает `prose.roleSections` из той же настройки, что `prose.glossaryBans`, новых импортов не берёт; значение по умолчанию стоит рядом с `glossaryBans` в `projects/agent-kit/assets/checks/rt-kit-checks.config.mjs`; `tools/tests/lib.sh` читается каждым набором `tools/tests/`, кроме `rename-icon-names.test.sh` со своей обвязкой; сценарий SC-UKV-2241 читает `tools/test-affected.mjs` как текст и сверяет имена его объекта окружения со строкой `unset` у `lib.sh`; сети нет |
| Coupling | `tools/visual/affected-stories.mjs` исходящие 1 → 1; `projects/agent-kit/assets/checks/check-prose-style.mjs` исходящие 1 → 1; циклов нет; импортов мимо входа нет |
| Patterns | паттерна нет: условие в уже стоящей функции `judge`, одна ветка в уже стоящем обходе `proseLines` и одна строка снятия переменных в `lib.sh` |
| Terms | новых слов нет: «скрипт шага», «набор историй», «таблица роли» стоят в спеках `docs/specs/ui-kit-v2/snapshots/` и `docs/specs/agent-kit/prose-guard/` |
| Input | из правки ветки, текста тела PR и окружения набора. SC-UKV-2240, `tools/tests/affected-stories.test.sh`: правка `tools/visual/<скрипт>.mjs` или `tools/shot/<скрипт>.mjs` строками `//…` — не снимает набор; строками `*…` блока комментария — не снимает; пустыми строками — не снимает; строкой `*/ const x = 1;` — снимает: после конца комментария стоит код; правка с одной строкой кода среди комментариев — снимает; новый или удалённый скрипт — снимает, как раньше. Принятый пропуск: строка продолжения выражения, начатая с `*`, и строка `//` внутри многострочной шаблонной строки читаются как комментарий. SC-AK-2547, `projects/agent-kit/tests/check-prose-style.test.sh`: таблица сразу под «## Точки», «## Цель», «## Points», «## Goal» — строки таблицы не судятся; текст после таблицы в том же разделе — судится; таблица под другим заголовком второго уровня — судится; таблица под «### Цель» — судится; таблица под «## Цель», отделённая от заголовка абзацем, — судится; раздел из `prose.roleSections` настройки дерева вместо списка по умолчанию — не судится; таблица под «## Points» и под «## Goal» — не судится. Таблица кончается первой строкой, которая не начинается с `|`. SC-UKV-2241, `tools/tests/suite-env.test.sh`: набор под экспортом `RT_AFFECTED_BASE=bogus`, `RT_AFFECTED_HEAD=bogus`, `RT_SUITES_BASE=bogus` видит каждую пустой; каждое имя `RT_…` объекта окружения `tools/test-affected.mjs` стоит в строке `unset` у `lib.sh`; каждый набор каталога `tools/tests/`, кроме `rename-icon-names.test.sh`, читает `lib.sh`. `tools/tests/merge-block.test.sh`: блок слияния найден в тексте `task-delivery-loop-ship`; строки `bot()` обоих текстов одинаковы. новые: SC-UKV-2240, SC-UKV-2241, SC-AK-2547 |
| Bounds | выход и строки отказа `affected-stories.mjs` не меняются; узоры слога и словаря проверки текстов не меняются; переменные хука в `lib.sh` снимаются, как раньше; переменные `RT_…` владельца, которые наборы читают нарочно (`RT_SNAPSHOT_UPDATE`, `RT_SNAPSHOT_REGISTRY`, `RT_PUSH_AHEAD_LOG`), не снимаются — поэтому список по именам бегуна, а не по приставке `RT_`, как в наборах пакета; копия `tools/check-prose-style.mjs` правится только раскладкой; закрытие, набор, отправка, PR и шаги после слияния переносятся из `task-delivery-loop-run` в новый текст паттерна `.claude/skills/task-delivery-loop-ship/SKILL.md` без правки слов; `tools/tests/merge-block.test.sh` читает блок слияния и строки `bot()` из обоих текстов; сеть — нет. SC-UKV-2241 стоит в спеке снимков: переменные `RT_AFFECTED_*` задаёт бегун затронутого, который гонит и снимки, а спеки пакета о наборах стоят у предела длины. Разделы ролей тела PR названы и в профиле дерева (`RT_PULL_POINTS_SECTION`, `RT_PULL_GOAL_SECTION` в `.claude/rt-kit/project.sh`); переименование раздела правит оба места |
| Priority | ложный отказ дороже пропуска: правка с одной строкой кода снимает набор, даже если остальные строки — комментарии; таблицу роли проверка не судит только сразу под заголовком раздела роли второго уровня, а не любую таблицу; простота выше охвата: правило цикла делится по шагам, без нового механизма |
| Budget | `tools/visual/affected-stories.mjs` плюс 10; `projects/agent-kit/assets/checks/check-prose-style.mjs` плюс 18; `projects/agent-kit/assets/checks/rt-kit-checks.config.mjs` плюс 4; `tools/tests/lib.sh` плюс 4; `tools/tests/merge-block.test.sh` плюс 6; `.claude/skills/task-delivery-loop-run/SKILL.md` сокращается до 230 строк; новых файлов кода: 0 — набор сценариев и текст паттерна не считаются; новых зависимостей: 0 |

## Task footprint

| What | Where |
| --- | --- |
| Скрипт шага снимков (правится) | `tools/visual/affected-stories.mjs`, `tools/tests/affected-stories.test.sh` |
| Окружение сценариев (правится) | `tools/tests/lib.sh`, `tools/tests/suite-env.test.sh` |
| Проверка текстов (правится) | `projects/agent-kit/assets/checks/check-prose-style.mjs`, `projects/agent-kit/assets/checks/rt-kit-checks.config.mjs`, `projects/agent-kit/tests/check-prose-style.test.sh` |
| Правило цикла (правится) | `.claude/skills/task-delivery-loop-run/SKILL.md`, `.claude/skills/task-delivery-loop-ship/SKILL.md`, `.claude/skills/task-delivery-loop/SKILL.md`, `.claude/skills/task-delivery-loop/pitfalls.md`, `CLAUDE.md`, `tools/tests/merge-block.test.sh` |
| Спеки сценариев (правится) | `docs/specs/ui-kit-v2/snapshots/scenarios.md` — SC-UKV-2240, SC-UKV-2241; `docs/specs/agent-kit/prose-guard/scenarios.md` — SC-AK-2547 |
| Разложенные копии (правится раскладкой) | `tools/check-prose-style.mjs`, `tools/rt-kit-checks.config.mjs` |
| Эпик (правится) | `docs/plans/review-findings-to-checks.md` — таблица 17 находок, строка G, точка B3, строка RT-4092 |
| Находки (создаётся) | `docs/plans/review-findings-to-checks-findings.md` — ответы ролей `skill-curator` по RT-4092 и RT-4093 из черновика этой сессии |

## Stages

### 1. Эпик: счёт находок

- **Steps:**
    1. План эпика держит таблицу 17 находок с видом закрытия: 14 проверкой, 1 разделением, 2 текстом
       Check: `printf '%s/%s/%s\n' "$(grep -cE '^\| *#([1-9]|1[0-7]) *\|.*\| *проверка *\|' docs/plans/review-findings-to-checks.md)" "$(grep -cE '^\| *#([1-9]|1[0-7]) *\|.*\| *разделение *\|' docs/plans/review-findings-to-checks.md)" "$(grep -cE '^\| *#([1-9]|1[0-7]) *\|.*\| *текст *\|' docs/plans/review-findings-to-checks.md)"` → /^14\/1\/2$/
    2. Строка G и точка B3 плана эпика называют тот же счёт, строка RT-4092 отмечена влитой
       Check: `set -o pipefail; grep -cE -e '^- \*\*G .*14 .*проверк.*1 .*разделен.*2 .*текст' -e '^- \*\*B3 .*#6.*#12.*#13.*#14' -e 'RT-4092 .*\| *влита *\|$' docs/plans/review-findings-to-checks.md` → = 3
    3. Находки ревью правил RT-4092 и RT-4093 стоят в файле находок эпика
       Check: `grep -c '^## RT-409[23]' docs/plans/review-findings-to-checks-findings.md` → = 2
- **Readiness sign:** счёт находок назван таблицей до кода, хвосты двух задач записаны.
- **Verified by:** проверки шагов.

### 2. Скрипты дерева

- **Steps:**
    1. Правка только комментариев скрипта шага снимков не снимает набор историй
       Check: `set -o pipefail; grep -q 'SC-UKV-2240' tools/tests/affected-stories.test.sh && bash tools/tests/affected-stories.test.sh | tail -1` → /: (11[2-9]|1[2-9][0-9]) ok, 0 failures$/
    2. Сценарии дерева не видят переменных, которые набор задаёт командам
       Check: `set -o pipefail; grep -q 'SC-UKV-2241' tools/tests/suite-env.test.sh && bash tools/tests/suite-env.test.sh | tail -1` → /: ([5-9]|[1-9][0-9]) ok, 0 failures$/
    3. Таблица роли сразу под разделом роли не судится проверкой текстов
       Check: `set -o pipefail; grep -q 'SC-AK-2547' projects/agent-kit/tests/check-prose-style.test.sh && bash projects/agent-kit/tests/check-prose-style.test.sh | tail -1` → /: (3[8-9]|[4-9][0-9]) ok, 0 провалов$/
- **Readiness sign:** каждый из трёх промахов назван сценарием, который падает на коде до задачи.
- **Verified by:** наборы дерева и пакета.

### 3. Правило цикла задач

- **Steps:**
    1. Правило цикла стоит с запасом строк и без выпавшего текста
       Check: `set -o pipefail; node tools/check-file-size.mjs >/dev/null && wc -l < .claude/skills/task-delivery-loop-run/SKILL.md | tr -d ' '` → /^(1[8-9][0-9]|2[0-2][0-9]|230)$/
    2. Закрытие, набор, PR и шаги после слияния стоят в паттерне `task-delivery-loop-ship`
       Check: `grep -c -e '^## 9, 11–12' -e '^## 13\. The PR' -e '^## After the merge' .claude/skills/task-delivery-loop-ship/SKILL.md` → = 3
    3. Правило цикла называет новый паттерн, сценарий блока слияния читает оба текста
       Check: `set -o pipefail; grep -q 'task-delivery-loop-ship' .claude/skills/task-delivery-loop/SKILL.md && bash tools/tests/merge-block.test.sh | tail -1` → /: (3[8-9]|[4-9][0-9]) ok, 0 failures$/
- **Readiness sign:** паттерн найден по правилу, оба текста под пределом, сценарий блока слияния зелёный.
- **Verified by:** проверки шагов.

### 4. Спеки и раскладка

- **Steps:**
    1. Три сценария стоят в спеках закоммиченной головы
       Check: `set -o pipefail; git grep -hoE '### SC-(AK-2547|UKV-224[01])' HEAD -- docs/specs | sort -u | wc -l` → = 3
    2. Копии разложены и аудит раскладки зелёный
       Check: `pnpm run agent-kit:check` → exit 0
- **Readiness sign:** спеки называют каждый новый сценарий, копии совпадают с пакетом.
- **Verified by:** проверки шагов.

## What counts as done

- Все шаги совпали по `step N.M`.
- Сценарии SC-UKV-2240, SC-UKV-2241 и SC-AK-2547 стоят в спеках и в наборах, наборы зелёные.
- Живая проверка: новые случаи против кода ветки RT-4093 дают провалы; команда и вывод записаны в ходе работы и
  в PR. Шаг её не меряет: шаги судят ветку, а «красное до» — код родителя.
- Таблица 17 находок и строка G в плане эпика сходятся.
- `pnpm run agent-kit:check` зелёный после раскладки.
