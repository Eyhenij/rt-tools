# План

**Task:** RT-3976 · **Branch:** RT-3976-changelog-line-per-task
**Behaviour:** unchanged — правится сборка журнала выпуска пакетов; приложения не трогаются (слово владельца «Да, строка на задачу»)
**Причина:** журнал выпуска строится из коммитов, а дерево делает много коммитов на одну задачу — каждый становится строкой журнала, читатель получает внутреннюю кухню работы вместо списка изменений — слово владельца «почему под одно задачей куча строк изменений?»

## Точки

- **A:** раздел выпуска 0.46.0 пакета правил — 24 строки коммитов и абзацы из блока `## [Unreleased]`; у RT-3934
  пять строк, у RT-3572 в разделе 0.41.0 шесть.
- **Эта задача доводит до:** раздел выпуска любого из шести пакетов — одна строка на влитую задачу: ключ задачи,
  заголовок PR и номер PR, знак ⚠ у ломающей правки; коммиты внутри задачи и рукописные абзацы в журнал не идут.
- **Признак:** сборщик на истории 0.45.1…0.46.0 пакета правил печатает ровно девять ключей RT-3914, RT-3924, RT-3934,
  RT-3935, RT-3937, RT-3938, RT-3947, RT-3953, RT-3954 — по одной строке, без темы слияния вместо заголовка; эпик
  RT-3913 строки не даёт; на 0.42.3…0.42.4 строку получает RT-3572, ветка которой вливала в себя главную, а эпик
  RT-3755 — нет.

## След задачи

| Что | Где |
| --- | --- |
| Code (новый) | `tools/changelog-release.mjs` |
| Code (удаляется) | `tools/fold-unreleased-changelog.cjs` |
| Code (правится) | `tools/release-metric.mjs` |
| Config (правится) | `package.json` |
| Config (правится) | `pnpm-lock.yaml` |
| Config (правится) | `knip.json` |
| Config (правится) | `.claude/rt-kit/assignments.md` |
| Code (правится) | `.github/workflows/publish-agent-kit.yml` |
| Code (правится) | `.github/workflows/publish-core.yml` |
| Code (правится) | `.github/workflows/publish-store.yml` |
| Code (правится) | `.github/workflows/publish-utils.yml` |
| Code (правится) | `.github/workflows/publish-ai-chat-protocol.yml` |
| Code (правится) | `.github/workflows/publish-ui-kit-v2.yml` |
| Docs (правится) | `.claude/skills/git-workflow/scripts/gather-context.sh` |
| Tests (новый) | `tools/tests/changelog-release.test.sh` |
| Docs (правится) | `docs/specs/agent-kit/checks/scenarios.md` |
| Docs (правится) | `.claude/skills/git-workflow/REFERENCE.md` |
| Docs (правится) | `.claude/skills/git-workflow/implementation.md` |
| Docs (правится) | `.claude/skills/doc-style/implementation.md` |
| Docs (правится) | `.claude/skills/lib-layers/implementation.md` |
| Docs (правится) | `.claude/skills/deploy-flow/implementation.md` |

## Решение

| Строка | Решение |
| --- | --- |
| Модули | `tools/changelog-release.mjs:sectionOf` — строки задач выпуска из слияний PR; `tools/changelog-release.mjs:titleOf` — заголовок PR из темы, тела слияния или с хоста по номеру PR; `tools/changelog-release.mjs:epicKeys` — ключи эпиков из строк «Эпик:» планов в `docs/plans/` |
| Зависимости | сборщик читает историю git и хост через `gh`; его зовут скрипты `changelog:<пакет>`; `tools/release-metric.mjs` и `tools/changelog-split.mjs` читают заголовок раздела прежнего вида и сборщик не импортируют |
| Зацепление | `tools/changelog-release.mjs` исходящие 0 → 0; `tools/release-metric.mjs` исходящие 0 → 0 — правится одна строка шапки; циклов нет; импортов мимо входа нет |
| Паттерны | паттерна нет: одна функция строит раздел по списку слияний, второй случай не просится |
| Термины | задача выпуска — слияние PR задачи, чьи собственные коммиты (её ключ в теме) меняют поставляемые файлы пакета; эпик — ключ, названный строкой «Эпик:» плана в `docs/plans/`; поставляемые файлы — путь пакета без графа кода, тестов, спек и журнала |
| Данные | из истории git: тема `[RT-N] <заголовок> (#M)`; тема `Merge pull request #M from …` с заголовком первой строкой тела; та же тема с пустым телом — заголовок с хоста; две PR одного ключа — одна строка; ветка задачи с влитой главной — строка по своим коммитам, чужие не засчитаны; эпик с собственным коммитом в пакет — строки нет; задача, менявшая только граф кода и тесты, — строки нет; коммит вне PR задачи — строки нет; `!` или `BREAKING CHANGE` в собственных коммитах задачи — знак ⚠; хост не ответил — отказано, выпуск стоит. новые: SC-AK-2282…SC-AK-2284; `tools/tests/changelog-release.test.sh` |
| Границы | заголовок раздела прежнего вида: `#` у минорного выпуска и `##` у правочного, `[<версия>](<сравнение>) (<дата>)` — его читают `tools/release-metric.mjs` и `tools/changelog-split.mjs`; прежние разделы журналов не переписываются; новых адресов сети нет — `gh` ходит на тот же хост токеном workflow `github.token`; права токена по умолчанию в дереве — чтение без PR, поэтому шесть workflow публикации объявляют `permissions` с `contents: read` и `pull-requests: read`; метка и коммит версии идут токеном `WORKFLOW_ACCESS_TOKEN` шага checkout, публикация — `NPM_TOKEN`, их права не меняются |
| Приоритет | точность над полнотой: строка на задачу без описания задачи; лучше остановить выпуск, чем написать строку без заголовка; раздел пакета — за секунды |
| Бюджет | `tools/changelog-release.mjs` до 200 строк; `package.json` плюс 0; новых файлов кода: 1 — набор сценариев не считается; новых зависимостей: 0 |

## Этапы

### 1. Сборщик строки на задачу

- **Steps:**
    1. Сценарии сборщика зелёные
       Check: `bash tools/tests/changelog-release.test.sh` → `the release journal by task: 10 ok, 0 failures`
    2. Шесть скриптов журнала зовут сборщик
       Check: `grep -c '"changelog:[a-z0-9-]*": "node tools/changelog-release.mjs' package.json` → = 6
    3. Свёртка блока Unreleased снята
       Check: `test ! -e tools/fold-unreleased-changelog.cjs && echo gone` → `gone`
    4. Прежний сборщик снят из зависимостей
       Check: `grep -q 'conventional-changelog' package.json knip.json` → exit 1
    5. Шесть workflow публикации дают сборщику токен хоста
       Check: `awk '/GH_TOKEN: \$\{\{ github.token \}\}/{t[FILENAME]=1} /^ *pull-requests: read *$/{p[FILENAME]=1} END{n=0; for (f in t) if (f in p) n++; print n}' .github/workflows/publish-agent-kit.yml .github/workflows/publish-core.yml .github/workflows/publish-store.yml .github/workflows/publish-utils.yml .github/workflows/publish-ai-chat-protocol.yml .github/workflows/publish-ui-kit-v2.yml` → = 6
    6. На истории 0.45.1…0.46.0 ровно девять ключей задач
       Check: `set -o pipefail; node tools/changelog-release.mjs --print --from rt-agent-kit@0.45.1 --to rt-agent-kit@0.46.0 projects/agent-kit | grep -o '^- \*\*RT-[0-9]*' | grep -o 'RT-[0-9]*' | sort | paste -sd' ' -` → `RT-3914 RT-3924 RT-3934 RT-3935 RT-3937 RT-3938 RT-3947 RT-3953 RT-3954`
    7. Задача с влитой главной получает строку, эпик — нет
       Check: `set -o pipefail; node tools/changelog-release.mjs --print --from rt-agent-kit@0.42.3 --to rt-agent-kit@0.42.4 projects/agent-kit | awk '/^- \*\*RT-3572\*\*/{a++} /^- \*\*RT-3755\*\*/{b++} END{print a+0, b+0}'` → `1 0`
    8. Заголовок раздела читают метрика и деление журнала
       Check: `set -o pipefail; node tools/changelog-release.mjs --print --from rt-agent-kit@0.45.1 --to rt-agent-kit@0.46.0 projects/agent-kit | head -1 | grep -cE '^#{1,2} \[0\.46\.0\]\('` → = 1
    9. Заголовок с хоста, а не тема слияния
       Check: `set -o pipefail; node tools/changelog-release.mjs --print --from rt-agent-kit@0.45.1 --to rt-agent-kit@0.46.0 projects/agent-kit | awk '/Merge pull request/{n++} /^- \*\*RT-3937\*\* [^(]/{t++} END{print n+0, t+0}'` → `0 1`
- **Readiness sign:** шаги 1.6–1.9 печатают ожидаемое.
- **Verified by:** `node tools/changelog-release.mjs --print --from rt-agent-kit@0.45.1 --to rt-agent-kit@0.46.0 projects/agent-kit` — заголовок раздела и девять строк вида `- **RT-N** <заголовок PR> ([#M](…))`.

### 2. Тексты поставки

- **Steps:**
    1. Справка поставки без блока Unreleased
       Check: `grep -qi 'unreleased' .claude/skills/git-workflow/REFERENCE.md` → exit 1
    2. Спутники правил и сбор контекста не говорят о прежнем журнале
       Check: `grep -qi -e 'unreleased' -e 'assembled from commit' -e 'update CHANGELOG' -e 'CHANGELOG FILES' .claude/skills/git-workflow/implementation.md .claude/skills/doc-style/implementation.md .claude/skills/lib-layers/implementation.md .claude/skills/deploy-flow/implementation.md .claude/skills/git-workflow/scripts/gather-context.sh tools/release-metric.mjs` → exit 1
    3. Сценарии сборщика в спеке
       Check: `grep -c '^### SC-AK-228[234] ' docs/specs/agent-kit/checks/scenarios.md` → = 3
- **Readiness sign:** ни один текст дерева не велит писать блок `## [Unreleased]` и не говорит, что журнал собран из
  тем коммитов.
- **Verified by:** `git grep -n -i -e 'unreleased' -e 'assembled from commit' -- .claude/skills docs/specs tools` — ни одной строки о сборке журнала.

## What this work does not do

- Прежние разделы журналов не переписываются: правка действует с ближайшего выпуска.
- Заметка дереву-потребителю «что сделать после подъёма» в журнал не идёт — владелец выбрал строку на задачу без
  неё; она остаётся в описании PR.
- Коммит вне PR задачи строки не даёт: подъём версии соседа, слияние сжатием от бота и коммит в ветке эпика вне его
  задач в журнал не идут.
- Задача судится по ключу в темах своих коммитов: правка пакета, закоммиченная без ключа, строки и знака ⚠ не даёт;
  ключ в теме держит практика дерева, а не проверка.
- Эпик узнаётся по плану в `docs/plans/`: план эпика, уехавший в архив до выпуска пакета, даст строку эпика рядом со
  строками его задач.
- Деление журнала по длине (`tools/changelog-split.mjs`) остаётся: журнал растёт медленнее, но растёт.
- Проверка путей документов и отрезанные части журнала — отдельная правка пакета правил, вне этой задачи.
