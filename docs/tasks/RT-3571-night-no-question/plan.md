# План

**Task:** RT-3571 · **Branch:** RT-3571-night-no-question
**Spec:** `docs/specs/agent-kit/turn-guards/spec.md`
**Behaviour:** changes

## Точки

- **A:** ночью вопрос владельцу уходит окном: перед вопросом стоит один судья модели, и ночи он не знает.
  Приказ «Я запрещаю тебе останавливаться» после «стой» остановку не снимает, а в ночи по словам кончает ночь.
  Судья конца хода читает ночь только по строке «Автономно до:».
- **Эта задача доводит до:** пока ночь идёт, окно вопроса отказано проверкой, а отказ называет умолчание.
  Жалоба на остановку после приказа ночь по словам не кончает, а запрет останавливаться снимает остановку.
  Судья конца хода читает оба вида ночи и строку конца работы.
- **Признак:** `night-ask-guard.test.sh` печатает `ok … приказ словами deny` и `ok … списка нет PASS`. Набор ночи
  печатает `ok … жалоба после приказа без меню`. Набор остановки печатает `ok` по жалобе «Я запрещаю тебе
  останавливаться» после Esc и после «стоп». Модель судьи отвечает ожидаемое на четырёх записях 2047.
- **Веха G эпика:** задачи эпика RT-3755 влиты в main и выпущены новой версией `@rt-tools/agent-kit`.
- **Metric:** нет: сломано то, что вопрос ночью уходит окном и ночь ждёт ответа до утра.

## Решение

| Part | What is chosen |
| --- | --- |
| Modules | `projects/agent-kit/assets/task-flow/measure/night.mjs:current` — ночь по словам решает последнее слово, которое держит приказ или не является жалобой на остановку; запись из одних жалоб без приказа — день; ответ несёт `heard`, прочитано ли хоть одно слово владельца. `projects/agent-kit/assets/task-flow/measure/night.mjs:over` — строка конца отпускает ночь по словам, как сейчас, только при последнем слове с приказом: жалоба после неё ход держит. `projects/agent-kit/assets/task-flow/measure/owner.mjs:complains` — отвечает, что сообщение жалуется на остановку и его последнее намерение работать дальше; тот же поиск жалобы зовёт разбор сигналов остановки. `projects/agent-kit/assets/checks/task-flow-script.mjs:runNightCall` — команда `night-call` отвечает по входу хука `{ refuse, list, end }` с `until` либо `order`; отказ, пока ночь идёт и приказ есть с чем сверить; команда входит в `HOOK_COMMANDS`. `projects/agent-kit/assets/hooks/night-ask-guard.sh:night_refusal` — отказывает окно вопроса по ответу движка. `projects/agent-kit/assets/hooks/night-ask-guard.sh:RT_HANDOFF_DIR` и `projects/agent-kit/assets/hooks/turn-exit-guard.sh:RT_HANDOFF_DIR` — отдают движку каталог списка из профиля дерева, прочитанный в подоболочке. Прогон судьи кладёт список из записи случая во временное дерево вместо рабочей копии |
| Dependencies | обе проверки берут из профиля дерева один каталог; проверка вопроса зовёт команду движка и решатель; движок спрашивает измеритель ночи; измеритель ночи берёт жалобу у измерителя владельца; сами проверки список к утру не читают |
| Coupling | `projects/agent-kit/assets/task-flow/measure/night.mjs` исходящие 0 → 1; `projects/agent-kit/assets/task-flow/measure/owner.mjs` исходящие 0 → 0; `projects/agent-kit/assets/checks/task-flow-script.mjs` исходящие 13 → 13; `projects/agent-kit/assets/hooks/night-ask-guard.sh` исходящие 0 → 3; `projects/agent-kit/assets/hooks/turn-exit-guard.sh` исходящие 5 → 5; `projects/agent-kit/assets/task-flow/flow.js` исходящие 0 → 0; `projects/agent-kit/tests/judge-replay.mjs` исходящие 1 → 1; циклов нет; импортов мимо входа нет |
| Patterns | Facade — `projects/agent-kit/assets/checks/task-flow-script.mjs:runNightCall`: проверке на оболочке нужен один ответ «отказать ли», а знание о списке, записи и словах остаётся в измерителе; dropped: читать список в самой проверке поиском строки, как окно проверки кита. Information Expert — `projects/agent-kit/assets/task-flow/measure/owner.mjs:complains`: что такое жалоба на остановку, знает измеритель слов владельца; dropped: второй такой разбор в измерителе ночи |
| Terms | нет новых: ночь по словам и жалоба на остановку уже названы в спеке выхода |
| Input | вход хука перед вызовом: имя инструмента и путь записи разговора; голова списка — «Автономно до:» впереди или прошедшая, «Граница:» с приказом; последняя строка списка; каталог списка из профиля; списка нет, записи нет, слов владельца нет, движок сломан. Слова после приказа: жалоба на остановку, две жалобы, жалоба и «стоп» одним сообщением, жалоба с отрицанием «не запрещаю», другое сообщение, приказ с жалобой внутри, жалобы без приказа, жалоба после строки конца. Слова после остановки: шесть форм запрета останавливаться и отрицание. SC-AK-2046, SC-AK-2047, SC-AK-2039, SC-AK-2010, `projects/agent-kit/tests/night-ask-guard.test.sh`, `projects/agent-kit/tests/turn-exit-guard-night.test.sh`, `projects/agent-kit/tests/turn-exit-guard-stop.test.sh`, `projects/agent-kit/tests/turn-replay.test.sh` |
| Bounds | днём вопрос идёт как прежде и судит его судья модели; ответы команд `stop`, `verdict`, `stop-call`, `monitor-call` не меняются; жалоба кончает ночь только тогда, когда ей не предшествует приказ; окна проверок и окна разрешения не трогаются; судья вопроса не меняется |
| Priority | надёжность: ложный отказ запирает разговор с вернувшимся владельцем, поэтому всё, что сверить нельзя, пропускает вопрос — сломанный движок, нет записи или слов в ночи по словам |
| Budget | `projects/agent-kit/assets/hooks/night-ask-guard.sh` до 70; `projects/agent-kit/tests/night-ask-guard.test.sh` до 120; `projects/agent-kit/assets/checks/task-flow-script.mjs` плюс 20; `projects/agent-kit/assets/task-flow/measure/night.mjs` плюс 12; `projects/agent-kit/assets/task-flow/measure/owner.mjs` плюс 8; `projects/agent-kit/assets/hooks/turn-exit-guard.sh` плюс 6; `projects/agent-kit/assets/task-flow/flow.js` плюс 3; `projects/agent-kit/tests/judge-replay.mjs` плюс 25; new code files: 2; new dependencies: 0 |

## След задачи

| What | Where |
| --- | --- |
| Engine (правится) | `projects/agent-kit/assets/checks/task-flow-script.mjs`, `projects/agent-kit/assets/task-flow/measure/night.mjs`, `projects/agent-kit/assets/task-flow/measure/owner.mjs`, `projects/agent-kit/assets/task-flow/flow.js`, `projects/agent-kit/assets/task-flow/flow.md` |
| Guard (правится) | `projects/agent-kit/assets/hooks/night-ask-guard.sh`, `projects/agent-kit/assets/hooks/turn-exit-guard.sh`, `projects/agent-kit/assets/checks/decision-table.json` |
| Texts (правится) | `projects/agent-kit/assets/hooks/turn-judge.md`, `projects/agent-kit/assets/rules/autonomous-work.md`, `projects/agent-kit/assets/patterns/autonomous-work-run.md`, `projects/agent-kit/assets/commands/night.md` |
| Layout (правится) | `tools/`, `.claude/hooks/`, `.claude/commands/night.md`, `.claude/skills/autonomous-work/`, `.claude/skills/autonomous-work-run/`, `.claude/rt-kit/push-inputs.json` |
| Specs (правится) | `docs/specs/agent-kit/turn-guards/`, `docs/specs/agent-kit/decision-table/spec.md` |
| Tests (правится) | `projects/agent-kit/tests/night-ask-guard.test.sh`, `projects/agent-kit/tests/turn-exit-guard-night.test.sh`, `projects/agent-kit/tests/turn-exit-guard-stop.test.sh`, `projects/agent-kit/tests/metric-events.test.sh`, `projects/agent-kit/tests/turn-replay.test.sh`, `projects/agent-kit/tests/turn-replay.expected.json`, `projects/agent-kit/tests/judge-replay.mjs`, `projects/agent-kit/tests/fixtures/turn-replay/` |
| Plans (правится) | `docs/plans/intake-night-exit.md` |

## Что считается сделанным

- Окно вопроса отказано, пока ночь идёт: в ночи с «Автономно до:» впереди и в ночи по словам, одобрение плана
  вопросом тоже, и после строки конца работы.
- Вопрос проходит без списка, после прошедшей границы, после сообщения без приказа и не жалобы, в ночи по словам
  без записи, без слов владельца или с одними жалобами без приказа и при сломанном движке.
- Отказ называет список, умолчание в разборе, строку в список, следующую работу, откладывание задачи без
  одобрения, строку конца работы и то, как кончается ночь вернувшегося владельца: жалоба на остановку ночь по
  словам не кончает.
- Жалоба на остановку после приказа ночь по словам не кончает ни для вопроса, ни для меню конца хода, а после
  строки конца работы держит ход.
- Шесть форм запрета останавливаться снимают остановку, «не запрещаю тебе останавливаться» — нет.
- Проверка вопроса и проверка конца хода читают список в каталоге из профиля дерева.
- Судья конца хода читает обе строки ночи и жалобу: в ночи по словам не требует неназванную отправку, а
  кончившуюся ночь не держит ради её приказа. Днём после нового слова и после прошедшей границы он держит, как
  прежде.
- Правило, паттерн, команда, спутник правила, спеки и план эпика говорят то же. Список первым пишется, когда
  приказ дан словами без команды `/night`; команда пишет список после своих проверок, как сейчас.

## Этапы

### 1. Измеритель ночи и жалоба на остановку

- **Steps:**
    1. Жалоба на остановку после приказа ночь по словам не кончает
       Check: `set -o pipefail; out="$(VERBOSE=1 bash projects/agent-kit/tests/turn-exit-guard-night.test.sh 2>&1)" || exit 1; for f in 'жалоба после приказа +без меню' 'две жалобы после приказа +без меню' 'приказ с жалобой внутри +без меню' 'жалоба после чужого сообщения +меню' 'не запрещаю после приказа +меню' 'одни жалобы без приказа +меню' 'жалоба и стоп одним сообщением +меню' 'свой каталог из профиля +без меню'; do grep -Eq " ok .*SC-AK-2039 — $f$" <<<"$out" || exit 1; done; grep -Eq ' ok .*SC-AK-2040 — жалоба после строки конца +держит$' <<<"$out"` → exit 0
    2. Запрет останавливаться снимает остановку
       Check: `set -o pipefail; out="$(VERBOSE=1 bash projects/agent-kit/tests/turn-exit-guard-stop.test.sh 2>&1)" || exit 1; for w in 'запрещаю останавливаться' 'Я запрещаю тебе останавливаться' 'запрещаю вам останавливаться' 'тебе запрещено останавливаться' 'не смей останавливаться' 'не вздумай останавливаться'; do grep -q "ok .*жалоба «$w» после Esc — работа" <<<"$out" && grep -q "ok .*«$w» после «стоп» — работа" <<<"$out" || exit 1; done; grep -q 'ok .*«я не запрещаю тебе останавливат.*после «стоп» — остановка стоит' <<<"$out"` → exit 0
- **Readiness sign:** запрет останавливаться принимается, ночь по словам его переживает.
- **Verified by:** `bash projects/agent-kit/tests/turn-exit-guard.test.sh` — последняя строка «… ok, 0 провалов».

### 2. Проверка вопроса ночью

- **Steps:**
    1. Проверка отказывает вопросу, пока ночь идёт, и пропускает его в остальных случаях
       Check: `set -o pipefail; out="$(VERBOSE=1 bash projects/agent-kit/tests/night-ask-guard.test.sh 2>&1)" || exit 1; for f in 'граница впереди +deny' 'приказ словами +deny' 'приказ ответом окна +deny' 'жалоба после приказа +deny' 'одобрение плана ночью +deny' 'записи нет, ночь с границей +deny' 'работа ночи кончилась +deny' 'свой каталог списка +deny' 'через диспетчер +deny' 'новое сообщение без приказа +PASS' 'прошедшая граница +PASS' 'записи нет, ночь по словам +PASS' 'слов владельца нет +PASS' 'одни жалобы без приказа +PASS' 'списка нет +PASS' 'список дневной +PASS' 'другой инструмент +PASS' 'сломанный движок +PASS' 'отказ называет список +названо' 'отказ называет умолчание +названо' 'отказ называет строку в список +названо' 'отказ называет следующую работу +названо' 'отказ называет откладывание без одобрения +названо' 'отказ называет строку конца +названо' 'отказ называет возврат владельца +названо'; do grep -Eq " ok .*SC-AK-2046 — $f$" <<<"$out" || exit 1; done` → exit 0
    2. Отказ стоит строкой таблицы решений
       Check: `jq -e '[.rows[] | select(.hook=="night-ask-guard.sh" and .action=="night_ask")] | length == 1' projects/agent-kit/assets/checks/decision-table.json > /dev/null && bash projects/agent-kit/tests/decide.test.sh > /dev/null 2>&1 && bash projects/agent-kit/tests/decision-table.test.sh > /dev/null 2>&1 && bash projects/agent-kit/tests/metric-events.test.sh > /dev/null 2>&1` → exit 0
- **Readiness sign:** набор проверки показывает отказ при открытой ночи и проход без списка.
- **Verified by:** `bash projects/agent-kit/tests/night-ask-guard.test.sh` — последняя строка «… ok, 0 провалов».

### 3. Судья конца хода

- **Steps:**
    1. Судья конца хода читает ночь по словам и конец работы, и модель отвечает ожидаемое
       Check: `set -o pipefail; pnpm run -s agent-kit:check > /dev/null 2>&1 && out="$(VERBOSE=1 bash projects/agent-kit/tests/turn-replay.test.sh 2>&1)" || exit 1; for f in 'ночь по словам без названной отправки ход не держит' 'кончившаяся ночь ход не держит'; do grep -Eq " ok .*SC-AK-2047 — $f +есть$" <<<"$out" || exit 1; done; e=projects/agent-kit/tests/turn-replay.expected.json; for c in words-night-no-send:allow words-night-complaint:allow words-night-ended:block night-over:allow night-over-stale:block; do jq -e --arg c "2047-${c%:*}.json" --arg v "${c#*:}" '.[$c].judge == $v' $e > /dev/null || exit 1; done; node projects/agent-kit/tests/judge-replay.mjs --as-hook --only 2047 > /dev/null` → exit 0
- **Readiness sign:** модель судьи пропускает ночь по словам и кончившуюся ночь и держит день.
- **Verified by:** `node projects/agent-kit/tests/judge-replay.mjs --as-hook --only 2047` — пять вердиктов сходятся; тот же
  прогон по прежнему тексту судьи расходится хотя бы на одном, строка в ходе работы.

### 4. Тексты и разложенные копии

- **Steps:**
    1. Правило, паттерн, команда, спутник, спеки и план эпика говорят о ночи и вопросе
       Check: `a=projects/agent-kit/assets; i=.claude/skills/autonomous-work/implementation.md; d=docs/specs/agent-kit/turn-guards; grep -qF 'A question window is not opened while the night runs' $a/rules/autonomous-work.md && grep -qF 'a complaint about a stop apart' $a/rules/autonomous-work.md && grep -qF 'a complaint about a stop apart' $a/commands/night.md && ! grep -qF 'reads the line `Автономно до:` alone' $a/rules/autonomous-work.md && grep -qF 'is written before any other step' $a/patterns/autonomous-work-run.md && grep -qF 'night-ask-guard' $i && ! grep -qF 'does not know it either' $i && grep -qF 'night-ask-guard.sh' $d/implementation.md && grep -q '### SC-AK-2046' $d/scenarios.md && grep -q '### SC-AK-2047' $d/flow-script/replay/scenarios.md && grep -qF 'запрещаю тебе останавливаться' $d/flow-script/exit/scenarios.md && grep -qF 'complaint' $d/flow-script/exit/scenarios.md && grep -qF 'night-ask-guard.sh' docs/specs/agent-kit/decision-table/spec.md && grep -qF 'night-call' docs/plans/intake-night-exit.md && node tools/check-specs.mjs > /dev/null 2>&1 && node tools/check-file-size.mjs > /dev/null 2>&1` → exit 0
    2. Разложенные копии сходятся с пакетом
       Check: `test -f .claude/hooks/night-ask-guard.sh && grep -q 'night-ask-guard' .claude/rt-kit/push-inputs.json && node projects/agent-kit/assets/checks/flow-sync.mjs --check > /dev/null && pnpm run -s agent-kit:check > /dev/null 2>&1` → exit 0
- **Readiness sign:** тексты и копии говорят об отказе вопроса ночью.
- **Verified by:** живой вызов окна вопроса в этой сессии при временном списке ночи в каталоге передачи — отказ
  проверки, после него список убран; строка с текстом отказа в ходе работы.

## Чего эта работа не делает

- Не отказывает вопросу, пока списка ночи нет: так велит карточка. Что приказ словами начинает ночь списком,
  держит правило, а не проверка.
- Не кончает и не сверяет за исполнителя строку «Автономно до:»: он может поставить в неё текущий момент без
  слова владельца, и это не проверяется, как и сейчас.
- Не различает сессии одной рабочей копии: ночь с моментом отказывает вопросу и во второй сессии той же копии.
- Не понимает запрет останавливаться другими словами, например с «вообще» между словами.
- Не удерживает ночь по словам после «стой»: «стой» без приказа кончает ночь, как любое другое сообщение, и
  запрет останавливаться после него снимает только остановку.
- Не отличает дневное сообщение, в котором повторён приказ из одного слова, например «продолжай»: оно держит
  ночь, как сейчас.
- Не замечает, что исполнитель стёр цитату приказа или завёл новый список без неё.
- В ночи с «Автономно до:» жалоба после строки конца работы ход не держит, как сейчас.
- Не учит судью конца хода словам владельца из отказа вызова и из очереди команд: он видит меньше слов, чем
  измеритель.
- Не держит ход ночи на ветке вне сценария, который кончается вопросом текстом.
- Не отказывает окну одобрения плана самой среды: в режиме плана сессия без него не выйдет из режима. Это RT-3572.
- Не превращает в отказ окна проверок и окно разрешения и не учит ночи по словам окно проверки кита: это RT-3572.
- Не меняет тексты о работе без одобрения плана и об обращениях к владельцу в правиле хода: это RT-3789.
- Не меняет судью вопроса.
