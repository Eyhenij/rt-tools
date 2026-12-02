# Plan

**Task:** RT-3876 · **Branch:** RT-3876-decider-knowledge-base
**Spec:** `docs/specs/agent-kit/decision-table/fork/spec.md`
**Behaviour:** changes

## Points

- **A:** слово владельца решатель находит только в разборе ветки и в плане эпика; сказанное в разговоре и в
  окнах вне них теряется, направления движения продукта нигде нет.
- **This task reaches:** каждое сообщение владельца и каждый его ответ в окне дословно ложатся в базу знаний ветки
  в репозитории; направление продукта собрано из дословных цитат базы; решатель закрывает развилку словом из
  базы или строкой направления без окна.
- **Sign:** `bash projects/agent-kit/tests/owner-words.test.sh` и `bash projects/agent-kit/tests/fork.test.sh` —
  случаи SC-AK-2117…SC-AK-2119 проходят.
- **Milestone G of the epic:** выпуск пакета, и задача после выпуска проходит от одобрения плана до PR без окна
  владельцу. Эта задача даёт решателю основание там, где разбор слова владельца не записал.
- **Metric:** строки решателя с основанием из базы или направления, вверх; база — 0 (02.12).

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | `projects/agent-kit/assets/hooks/owner-words.sh:entry` — дописывает слово владельца в `docs/product/owner-words/<ветка>.md`: набранное сообщение (`UserPromptSubmit`) и ответ в окне (`PostToolUse AskUserQuestion`); заголовок записи — дата, слово владельца — цитатой `> ` ниже; вопрос окна пишет агент, поэтому он стоит строкой `Вопрос окна: …`, которую решатель цитатой не берёт; похожее на ключ или токен вырезается; вставка (блок вставленного текста или кода) не пишется, на её месте строка `[вставка, N строк, не записана]` — репозиторий публичный; не пишет без настройки дерева `RT_OWNER_WORDS`, без ветки (отсоединённый HEAD) и сообщение приложения; слова вне ветки задачи (`main` и другие) ложатся в файл `<дата>-<сессия>.md` — два таких файла не сталкиваются при слиянии — ; на ветке задачи хук после записи сам коммитит каталог базы отдельным коммитом от машинного аккаунта профиля, только этот путь (`git commit -- docs/product/owner-words`) с сообщением `docs: слова владельца (<ключ задачи>)` и без git-хуков дерева — форматирование не должно менять дословное слово, FAIL-OPEN — копия остаётся чистой, а файлы, записанные на `main`, уходят с первым таким коммитом ветки задачи; на `main` (коммит туда запрещён) и во время слияния или перебазирования хук только пишет. `projects/agent-kit/assets/checks/fork.mjs:sourcesOf` — слово владельца ищется и в базе: своей ветки — при любом признаке, других веток — только у обратимой развилки; основание `--by direction` — строка `docs/product/direction.md`. `projects/agent-kit/assets/checks/fork.mjs:lookUp` — строка направления в счёт, только если её цитата «…» найдена дословно в словах владельца: во всей базе, в запросе разбора ветки, в абзаце «Слово владельца» любого плана эпика — так направление работает и в день выпуска, пока база пуста, и вне эпика. Основание «направление», как закон и миссия, не закрывает необратимое, внешнее и оплату. `projects/agent-kit/assets/hooks/git-guard-push-marks.sh:rt_push_mark_key` — ключ метки набора считается без каталога базы: коммит слова владельца не сбрасывает пройденный набор. |
| Dependencies | Хук берёт `hooks/utf8.sh` и `hooks/hook-input.sh`, как `owner-corrections.sh`, и профиль дерева, как `night-call.sh`; решатель читает файлы, импортов не прибавляет. |
| Coupling | `projects/agent-kit/assets/checks/fork.mjs` исходящие 0 → 0; `projects/agent-kit/assets/hooks/owner-words.sh` исходящие 0 → 2; cycles none |
| Patterns | паттерна нет: хук повторяет устройство `owner-corrections.sh`, основание — ещё одна строка источников решателя; отвергнуто — один общий файл базы (конфликт у каждой пары PR) и отметка «устарело» у направления (выключала его сразу после плана). |
| Terms | база знаний — файлы слов владельца по веткам; направление продукта — строки, каждая с цитатой из базы. Оба слова определяются в статье подописания. |
| Input | Хук: набранное сообщение и ответ в окне (ложатся), на `main` (ложится в файл даты и сессии, две сессии — два файла), сообщение приложения, отсоединённый HEAD, дерево без настройки (не ложатся), строка с токеном (вырезан), сообщение со вставкой (вставка заменена строкой), слово на ветке задачи — запись в `HEAD`, копия чистая, переход на `main` проходит; слово во время слияния — записано, не закоммичено; коммит слова после пройденного набора — метка набора в силе; дерево с отказывающим git-хуком коммита — запись всё равно в `HEAD`. SC-AK-2117, `projects/agent-kit/tests/owner-words.test.sh`. Решатель: `--by owner` с фразой базы своей ветки у внешней развилки (выбор), фразой базы чужой ветки у внешней (отказ) и у обратимой (выбор), фразой из вопроса окна (отказ); `--by direction` со строкой, чья цитата в словах владельца (выбор), с цитатой из плана другого эпика (выбор), без цитаты (отказ), у необратимой развилки (откладывается). SC-AK-2118, SC-AK-2119, `projects/agent-kit/tests/fork.test.sh`. |
| Bounds | Миссии не меняются: их задаёт владелец. Хук ничего не отказывает и в разговор не пишет (FAIL-OPEN). Чужое дерево пакета без настройки базы не ведёт. Записи только дописываются; файл ветки входит в коммиты её работы. |
| Priority | Надёжность важнее полноты: необратимое закрывает только слово своей ветки, направление — только с цитатой владельца. |
| Budget | `projects/agent-kit/assets/checks/fork.mjs` plus 25; `projects/agent-kit/assets/hooks/owner-words.sh` до 75; `projects/agent-kit/assets/hooks/git-guard-push-marks.sh` plus 6; новых файлов кода: 2 — хук и набор `owner-words.test.sh`; новых зависимостей: 0. |

## Task footprint

| What | Where |
| --- | --- |
| Specs (правится) | `docs/specs/agent-kit/decision-table/fork/` |
| Code (правится) | `projects/agent-kit/assets/checks/fork.mjs`, `projects/agent-kit/assets/hooks/owner-words.sh`, `projects/agent-kit/assets/hooks/git-guard-push-marks.sh` |
| Decision table (правится) | `projects/agent-kit/assets/checks/decision-table.json` |
| Tests (правится) | `projects/agent-kit/tests/fork.test.sh`, `projects/agent-kit/tests/owner-words.test.sh` |
| Pattern (правится) | `projects/agent-kit/assets/patterns/task-flow-start.md` |
| Knowledge base (правится) | `docs/product/direction.md`, `.claude/rt-kit/project.sh` (настройка `RT_OWNER_WORDS`) |
| Release note (правится) | `projects/agent-kit/CHANGELOG.md` |
| Laid-out copies (правится) | `tools/`, `.claude/hooks/` |

## What counts as done

- Сообщение владельца и его ответ в окне дословно лежат в базе ветки в репозитории.
- Решатель закрывает развилку словом из базы и строкой направления с цитатой владельца; необратимое — только
  словом своей ветки.

## Stages

### 1. Описание и сценарии

- **Steps:**
    1. Статья и сценарии SC-AK-2117…SC-AK-2119
       Check: `grep -c 'SC-AK-211[789]' docs/specs/agent-kit/decision-table/fork/scenarios.md` → >= 3
- **Readiness sign:** описание называет базу, направление и границу необратимого.
- **Verified by:** `node tools/check-specs.mjs` — без расхождений по подописанию.

### 2. База знаний

- **Steps:**
    1. Хук и строка таблицы
       Check: `grep -c 'owner-words' projects/agent-kit/assets/checks/decision-table.json` → >= 1
    2. Случаи набора хука
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/owner-words.test.sh 2>&1 | grep -c 'ok .*SC-AK-2117'` → >= 5
- **Readiness sign:** сообщение и ответ в окне ложатся, остальное — нет, токен вырезан.
- **Verified by:** `bash projects/agent-kit/tests/owner-words.test.sh` — 0 провалов.

### 3. Решатель

- **Steps:**
    1. Основание из базы и направления
       Check: `grep -c 'direction' projects/agent-kit/assets/checks/fork.mjs` → >= 3
    2. Случаи набора решателя
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/fork.test.sh 2>&1 | grep -c 'ok .*SC-AK-211[89]'` → >= 5
- **Readiness sign:** слово базы и направление выбирают, чужая ветка у необратимого и строка без цитаты отказаны.
- **Verified by:** `bash projects/agent-kit/tests/fork.test.sh` — 0 провалов.

### 4. База дерева, журнал и раскладка

- **Steps:**
    1. Направление дерева и настройка базы
       Check: `node projects/agent-kit/assets/checks/fork.mjs --question 'Спросить владельца после планирования?' --option 'решить самому' --option спросить --reversible --by direction 'После планирования агент решает сам и не тревожит владельца' --pick 'решить самому' --undo 'решить самому=5' --dry` → /"decision":"pick"/
    2. Пересборка направления при планировании
       Check: `grep -c 'direction.md' projects/agent-kit/assets/patterns/task-flow-start.md` → >= 1
    3. База включена в этом дереве
       Check: `bash -c '. .claude/rt-kit/defaults/project.sh; . .claude/rt-kit/project.sh; printf "%s\n" "${RT_OWNER_WORDS:-}"'` → `1`
    4. Заметка в журнале пакета
       Check: `grep -c 'owner-words' projects/agent-kit/CHANGELOG.md` → >= 1
    5. Разложить пакет
       Check: `grep -c 'owner-words' .claude/hooks/owner-words.sh` → >= 1
- **Readiness sign:** направление этого дерева лежит в истории, база ведётся, копии сходятся с пакетом.
- **Verified by:** `pnpm run -s agent-kit:check` — «сходится».

## What this work does not do

- Не меняет миссии и не переносит в базу прошлые разговоры: записи хоста держат и вставленные логи, а
  репозиторий публичный; база начинается с первого сообщения после раскладки.
- Не сжимает и не чистит базу: записи только дописываются.
- Не отправляет базу на хост сам: коммит базы уходит со следующей отправкой работы. Слова после последней
  отправки ветки уносит следующая задача цепочки, которая отходит от неё; после последней задачи эпика они
  ждут отправки следующей работы на этой машине.
