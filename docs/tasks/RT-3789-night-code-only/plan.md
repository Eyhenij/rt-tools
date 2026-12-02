# Plan

**Task:** RT-3789 · **Branch:** RT-3789-night-code-only
**Spec:** `docs/specs/agent-kit/turn-guards/spec.md`
**Behaviour:** changes

## Points

- **A:** ночью у задачи без одобренного плана правило откладывает всю задачу, хотя проверки держат только код.
  Правила не называют меню, кнопку итога и окно разрешения такими же обращениями, как вопрос. Правило хода велит
  после двух отказов задать меню и не знает ночи. Отказ перед вызовом ночью зовёт принести цену обхода и ждать
  слова владельца.
- **This task reaches:** ночью без одобрения плана ждёт только код: ветка, разбор, план и чтение плана ролями идут.
  Вопрос, меню, кнопка итога и окно разрешения названы одним запретным обращением. Правило хода называет замену
  меню ночью. Ночной отказ перед вызовом и отказ проверки совести не зовут ждать слова владельца.
- **Sign:** отказ реальной проверки перед вызовом при ночном списке называет строку списка к утру, не зовёт ждать
  слова и называет законную форму обхода с оговоркой; днём отказ прежний. `bash projects/agent-kit/tests/deny-tail-night.test.sh`
  и `bash projects/agent-kit/tests/decide.test.sh` дают ноль провалов, `agent-kit:check` зелёный.
- **Milestone G of the epic:** задачи эпика RT-3756 выпущены новой версией пакета. Эта задача даёт точку B для
  RT-3789; выпуск идёт после слияния RT-3826…RT-3828 и входит в эпик, а не в эту задачу.
- **Metric:** нет: чинятся тексты ночи и слова отказов, число ночных остановок по записям считает следующий разбор.

## Что меняется из одобренного

Выбор владельцу: статья RT-3587 «на одобрении плана ночью задача, чей код держит проверка, откладывается целиком».

- **Было:** ночью задача без одобрения плана откладывается целиком, и закон говорит «задача, упёршаяся в слово
  владельца, откладывается целиком».
- **Станет:** ждёт только код. Ветка, разбор, план и чтение плана ролями идут, список к утру называет недостающее
  одобрение. Целиком задача откладывается лишь тогда, когда нужен ответ владельца, а умолчания у него нет. Закон
  получает ту же оговорку, иначе правило спорит с ним. Приказ работать самому по-прежнему не одобрение.
- **Цена:** в задаче с неодобренным планом остаётся ветка с папкой, но без кода; список к утру её называет.
- **Отклонено:** править одно правило и оставить закон; снять одобрение ночью.

Код хвоста отказа в эту задачу входит по плану эпика, точка B: «общий хвост отказов… отдан сюда».

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | `projects/agent-kit/assets/hooks/deny-tail.sh:rt_night_tail` — если в каталогах передач лежит список ночи, спрашивает ночь у движка по входу хука и составляет ночной хвост из слов таблицы: список вместо ожидания слова, форма обхода с оговоркой. Без списка не запускает движок. Показывает `rt_deny_tail`, который берёт вход из `RT_HOOK_INPUT` и не спрашивает ночь, когда вызывающий её назвал (`RT_DECIDE_NIGHT`). `projects/agent-kit/assets/checks/decide.mjs:atNight` — подставляет в ночной хвост форму обхода из параметров отказа. `projects/agent-kit/assets/hooks/decide.sh:rt_decide` — отдаёт `rt_deny_tail` вход хука. Тексты: правило `autonomous-work`, закон ночной работы, правило `turn-conduct`, образец `autonomous-work-run`, ночное действие состояния в `flow.js`, строки таблицы решений. |
| Dependencies | `deny-tail.sh` подключает `night-call.sh` и читает таблицу решений рядом с решателем (`RT_DECISION_TABLE`, иначе соседний каталог проверок). Нет файла таблицы или нет списка: хвост дневной и без пустой строки. Новых импортов в коде на node нет. Прямые вызывающие, проверки пакета и этого дерева (`git-guard-push-tests.sh`, `cargo-mark-guard.sh`, `kit-approval-guard.sh`, `package-release-guard.sh`, `e2e-coverage-guard.sh`), берут вход из `RT_HOOK_INPUT`, который уже стоит. |
| Coupling | `projects/agent-kit/assets/checks/decide.mjs` incoming 1 → 1, outgoing 1 → 1; `deny-tail.sh` и `decide.sh` оболочка, связи по импортам не считаются |
| Patterns | паттерна нет: одна подстановка в готовом ночном слове и одна функция оболочки; общий помощник для двух мест не нужен. |
| Terms | Новых слов нет: «обращение к владельцу», «список к утру» и «хвост отказа» уже в описаниях пакета. |
| Input | Отказ с хвостом перед вызовом: ночь по границе, ночь по словам с записью разговора во входе, день, нет списка, нет таблицы, движок сломан или долгий, форма обхода названа и не названа; вызывающий уже назвал ночь (конец хода, совесть) и ночной хвост стоит ровно один раз; хвост составляет сама проверка; настоящий отказ хука. SC-AK-2074, `projects/agent-kit/tests/decide.test.sh`. SC-AK-2075, `projects/agent-kit/tests/deny-tail-night.test.sh`. Слова об одобрении: SC-AK-2073, `projects/agent-kit/tests/night-ask-guard.test.sh` и `projects/agent-kit/tests/turn-exit-guard-night.test.sh`. Слова совести: SC-AK-2076, `projects/agent-kit/tests/conscience-guard.test.sh`. |
| Bounds | Дневные слова отказов не меняются, кроме строки совести: она называет и день, и ночь. Ночные слова конца хода и вопроса прежние по смыслу. Одобрение плана ночью не засчитывается, приказ работать самому не одобрение. Упавший движок оставляет дневной хвост, как раньше. Проверки на кнопку итога нет: в журнале пакета остаётся словом. |
| Priority | Не простоять ночь важнее краткости; днём отказ не платит запуска движка, пока нет списка к утру. |
| Budget | `projects/agent-kit/assets/hooks/deny-tail.sh` плюс 45 строк; `projects/agent-kit/assets/hooks/decide.sh` плюс 3; `projects/agent-kit/assets/checks/decide.mjs` плюс 6; новых файлов кода: 0; новых файлов проверок: 1; новых зависимостей: 0. |

## Task footprint

| What | Where |
| --- | --- |
| Specs (правится) | `docs/specs/agent-kit/turn-guards/` |
| Laws (правится) | `projects/agent-kit/assets/laws/autonomous-work.md` |
| Rules (правится) | `projects/agent-kit/assets/rules/autonomous-work.md`, `projects/agent-kit/assets/rules/turn-conduct.md` |
| Rule companions (правится) | `.claude/skills/autonomous-work/implementation.md`, `.claude/skills/turn-conduct/implementation.md`, `.claude/skills/task-flow-owner/implementation.md` |
| Code (правится) | `projects/agent-kit/assets/hooks/deny-tail.sh`, `projects/agent-kit/assets/hooks/decide.sh`, `projects/agent-kit/assets/checks/decide.mjs`, `projects/agent-kit/assets/checks/decision-table.json`, `projects/agent-kit/assets/task-flow/flow.js`, `projects/agent-kit/assets/patterns/autonomous-work-run.md` |
| Tree guards (читаются) | `.claude/hooks/cargo-mark-guard.sh`, `.claude/hooks/kit-approval-guard.sh`, `.claude/hooks/package-release-guard.sh`, `.claude/hooks/e2e-coverage-guard.sh` |
| Tests (правится) | `projects/agent-kit/tests/` |
| Release note (правится) | `projects/agent-kit/CHANGELOG.md` |
| Laid-out copies (правится) | `docs/constitution/autonomous-work.md`, `.claude/skills/`, `.claude/hooks/`, `tools/decide.mjs`, `tools/decision-table.json`, `tools/task-flow/flow.js` |
| Epic plan (правится) | `docs/plans/intake-merge-engine.md` |

## What counts as done

- Правило и закон говорят: без одобрения плана ночью ждёт код, остальное идёт; задача откладывается целиком только
  для ответа владельца, умолчания у которого нет.
- Одна статья правила называет вопрос, меню, кнопку итога, просьбу об одобрении и вызов с окном разрешения одним
  запретным обращением и называет замену.
- Правило хода называет замену меню ночью: умолчание с ценой, строку списка или откладывание.
- Ночной отказ перед вызовом, у которого общий хвост, не зовёт ждать слова владельца ни через решатель, ни у
  проверок, составляющих хвост сами; хвост стоит один раз. Название законной формы обхода остаётся.
- Отказ проверки совести ночью называет повтор строкой списка к утру.
- Два файла привязок этого дерева называют `.rt-handoff`.

## Stages

### 1. Описание

- **Steps:**
    1. Записать сценарии ночи в описание
       Check: `grep -cE '^### SC-AK-207[3-6] ' docs/specs/agent-kit/turn-guards/scenarios.md` → = 4
    2. Записать правила ночи в описание
       Check: `grep -c 'only the code waits' docs/specs/agent-kit/turn-guards/spec.md` → >= 1
- **Readiness sign:** описание называет ожидание кода, один запретный вызов и ночной хвост.
- **Verified by:** `grep -cE '^### SC-AK-207[3-6] ' docs/specs/agent-kit/turn-guards/scenarios.md` — четыре сценария.

### 2. Хвост отказа ночью

- **Steps:**
    1. Решатель подставляет форму обхода в ночные слова
       Check: `set -o pipefail; grep -q 'SC-AK-2074' projects/agent-kit/tests/decide.test.sh && bash projects/agent-kit/tests/decide.test.sh | grep -c ', 0 провалов$'` → = 1
    2. Хвост, который составляет сама проверка, ночью называет список и форму обхода
       Check: `set -o pipefail; test -f projects/agent-kit/tests/deny-tail-night.test.sh && grep -q 'SC-AK-2075' projects/agent-kit/tests/deny-tail-night.test.sh && bash projects/agent-kit/tests/deny-tail-night.test.sh | tail -1` → /, 0 провалов$/
- **Readiness sign:** оба набора зелёные; набор хвоста гоняет вход с ночью по словам, день, отсутствие списка и таблицы, один хвост на отказ и настоящий отказ хука.
- **Verified by:** `bash projects/agent-kit/tests/deny-tail-night.test.sh` — провалов нет.

### 3. Слова ночи о коде и об обращениях

- **Steps:**
    1. Ночные слова об одобрении плана и ночное действие состояния называют ожидание кода
       Check: `set -o pipefail; grep -q 'SC-AK-2073' projects/agent-kit/tests/night-ask-guard.test.sh && grep -q 'SC-AK-2073' projects/agent-kit/tests/turn-exit-guard-night.test.sh && test "$(grep -c 'the task is postponed' projects/agent-kit/assets/task-flow/flow.js)" = 0 && test "$(grep -c 'its code waits' projects/agent-kit/assets/task-flow/flow.js)" = 1 && bash projects/agent-kit/tests/night-ask-guard.test.sh | tail -1 && bash projects/agent-kit/tests/turn-exit-guard-night.test.sh | tail -1` → /, 0 провалов$/
    2. Слова отказа проверки совести называют день и строку списка ночью
       Check: `set -o pipefail; grep -q 'SC-AK-2076' projects/agent-kit/tests/conscience-guard.test.sh && bash projects/agent-kit/tests/conscience-guard.test.sh | tail -1` → /, 0 провалов$/
    3. Одна статья правила называет все обращения запретными
       Check: `perl -0777 -ne 'print /Every address to a person.*?menu.*?button.*?approval.*?permission window/s ? 1 : 0' projects/agent-kit/assets/rules/autonomous-work.md` → = 1
    4. Статьи правила и закона об одобрении плана ночью
       Check: `set -o pipefail; test "$(grep -c 'holds only the code' projects/agent-kit/assets/laws/autonomous-work.md)" = 1 && test "$(grep -c 'The order to work alone is not an approval' projects/agent-kit/assets/rules/autonomous-work.md)" = 1 && test "$(grep -c 'postponed whole until the plan is approved' projects/agent-kit/assets/rules/autonomous-work.md)" = 0 && perl -0777 -ne 'print /only the code a guard holds/s ? 1 : 0' projects/agent-kit/assets/rules/autonomous-work.md` → = 1
    5. Статья правила хода о замене меню ночью
       Check: `perl -0777 -ne 'print /At night the menu is not offered.*?default.*?morning list.*?postpone/s ? 1 : 0' projects/agent-kit/assets/rules/turn-conduct.md` → = 1
    6. Образец ночи называет задачу, чей план ждёт одобрения
       Check: `grep -c 'plan waits for approval' projects/agent-kit/assets/patterns/autonomous-work-run.md` → >= 1
- **Readiness sign:** тексты правил, закона, образца и слова проверок говорят одно.
- **Verified by:** `bash projects/agent-kit/tests/night-ask-guard.test.sh` — провалов нет.

### 4. Привязки, раскладка и журнал

- **Steps:**
    1. Назвать `.rt-handoff` вместо прежней папки в двух файлах привязок
       Check: `set -o pipefail; { grep -c 'claude/handoff' .claude/skills/turn-conduct/implementation.md .claude/skills/task-flow-owner/implementation.md || true; } | awk -F: '{s+=$2} END {print s}' | grep -x 0 && grep -q 'rt-handoff' .claude/skills/turn-conduct/implementation.md && grep -q 'rt-handoff' .claude/skills/task-flow-owner/implementation.md && echo 0` → = 0
    2. Привязать статьи правил к коду и к отметке «не проверяется»
       Check: `grep -q 'Every address to a person' .claude/skills/autonomous-work/implementation.md && node tools/check-specs.mjs >/dev/null` → exit 0
    3. Написать заметку в журнале пакета с остаточным риском о кнопке итога
       Check: `set -o pipefail; awk '/^## \[Unreleased\]/{f=1;next} /^## \[/{f=0} f' projects/agent-kit/CHANGELOG.md | grep -cE 'только код|кнопк'` → >= 2
    4. Разложить пакет и сверить копии, адреса и длину файлов
       Check: `grep -q 'Every address to a person' .claude/skills/autonomous-work/SKILL.md && grep -q 'At night the menu is not offered' .claude/skills/turn-conduct/SKILL.md && grep -q 'holds only the code' docs/constitution/autonomous-work.md && pnpm run -s agent-kit:check >/dev/null && node tools/check-doc-paths.mjs >/dev/null && node tools/check-file-size.mjs >/dev/null` → exit 0
- **Readiness sign:** описание, привязки, раскладка и адреса сходятся.
- **Verified by:** `pnpm run -s agent-kit:check` — код 0.

## What this work does not do

- Не снимает одобрение плана ночью и не засчитывает приказ работать самому за одобрение.
- Не добавляет проверку на кнопку итога и не меняет число кругов ревью.
- Не меняет замер ночи по словам.
- Не трогает проверки, чей отказ без хвоста.
