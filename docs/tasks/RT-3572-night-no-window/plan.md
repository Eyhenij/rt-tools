# План

**Task:** RT-3572 · **Branch:** RT-3572-night-no-window
**Spec:** `docs/specs/agent-kit/turn-guards/spec.md`
**Behaviour:** changes

## Точки

- **A:** пока идёт ночь, четыре проверки пакета с ответом `ask` и сама среда открывают окно и ждут человека.
  Проверка одобрения кита видит одну ночь с моментом. Вход в режим плана ночью не отказан. Отказы конца хода
  ночью велят задать вопросы и принести цену обхода, а строка умолчания после жалобы называет выход, который ход не
  отпускает. О ходе, кончившемся после отказов подряд, следующий ход не знает.
- **Эта задача доводит до:** пока идёт ночь, окно проверки и окно разрешения среды становятся отказом, а вход в
  режим плана отказан. Отказы конца хода ночью не велят спрашивать и не называют мёртвый выход. Следующий ход
  начинается строкой о том, что прошлый ход среда закончила после отказов подряд. Команда ночи печатает правила
  разрешений.
- **Признак:** `decide.test.sh` печатает `ok … SC-AK-2052 — ночью ask уходит отказом` и
  `ok … SC-AK-2052 — днём остаётся ask`; `night-permission-guard.test.sh` —
  `ok … SC-AK-2058 — окно разрешения ночью отказано`; `night-ask-guard.test.sh` —
  `ok … SC-AK-2053 — вход в режим плана ночью`; `turn-capped-notice.test.sh` — случаи SC-AK-2054; набор ночи конца
  хода — случаи SC-AK-2055 и 2056. Окно среды в сессии владельца проверяется вживую.
- **Веха G эпика:** задачи эпика RT-3755 влиты в main и выпущены новой версией `@rt-tools/agent-kit`.
- **Metric:** нет: сломано то, что окно ночью ждёт человека до утра.

## Решение

| Part | What is chosen |
| --- | --- |
| Modules | `projects/agent-kit/assets/hooks/night-call.sh:rt_night_call` — отвечает по входу хука, идёт ли ночь: находит движок, берёт каталог списка из профиля дерева и зовёт `night-call` с пределом времени. `projects/agent-kit/assets/hooks/night-permission-guard.sh:permission_refusal` — отклоняет окно разрешения среды, пока идёт ночь; выход из режима плана, вопрос и правку списка ночи пропускает. `projects/agent-kit/assets/hooks/turn-capped-notice.sh:capped_refusals` — на новом запросе ищет в записи разговора служебную строку среды об обрыве хода после предыдущего запроса и называет его: число из этой строки, состояние, шаг и время из последнего отзыва проверки остановки. `projects/agent-kit/assets/hooks/night-ask-guard.sh:night_action` — называет действие таблицы по инструменту: вопрос окном или вход в режим плана. `projects/agent-kit/assets/hooks/decide.sh:rt_decide` — спрашивает ночь при ответе `ask`, передаёт решателю ночь вызывающего и отдаёт отказ события разрешения его формой. `projects/agent-kit/assets/checks/decide.mjs:atNight` — делает из ответа `ask` отказ по тексту ночи и меняет общий хвост отказа на ночной. `projects/agent-kit/assets/checks/decision-table.mjs:runProbe` — читает отказ события разрешения. `projects/agent-kit/assets/task-flow/measure/night.mjs:current` — отдаёт с ночью по словам признак, что строка конца ход не отпустит. `projects/agent-kit/assets/checks/flow-verdict.mjs:nightLines` — называет строку конца выходом только там, где она отпускает. `projects/agent-kit/assets/checks/flow-verdict.mjs:nightAction` — действие состояния ночью из поля `night` описания хода работы (`projects/agent-kit/assets/task-flow/flow.js`), строка о вопросе и о внешнем шаге. `projects/agent-kit/assets/checks/task-flow-script.mjs:runVerdict` — отдаёт ночь каждому отказу и в ответе вывода. `projects/agent-kit/assets/hooks/turn-exit-guard.sh:night_of_verdict` — берёт ночь из ответа вывода для решателя. `projects/agent-kit/assets/hooks/dispatch.sh:rt_dispatch_refused` — узнаёт отказ ветки в каждой его форме. `.claude/hooks/kit-approval-guard.sh` свой разбор момента сохраняет и спрашивает `rt_night_call` о ночи по словам |
| Dependencies | вызов решателя, проверка вопроса, проверка окна среды и проверка одобрения кита берут ночь у `night-call.sh`; помощник не берёт никого и зовёт движок командой; решатель на node дерево и разговор не читает, ночь приходит в запросе; строка о восьми отказах читает только запись разговора |
| Coupling | `projects/agent-kit/assets/hooks/night-call.sh` исходящие 0 → 0; `projects/agent-kit/assets/hooks/night-permission-guard.sh` исходящие 0 → 4; `projects/agent-kit/assets/hooks/turn-capped-notice.sh` исходящие 0 → 2; `projects/agent-kit/assets/hooks/night-ask-guard.sh` исходящие 3 → 4; `projects/agent-kit/assets/hooks/decide.sh` исходящие 4 → 5; `projects/agent-kit/assets/checks/decide.mjs` исходящие 1 → 1; `projects/agent-kit/assets/checks/decision-table.mjs` исходящие 1 → 1; `projects/agent-kit/assets/checks/flow-verdict.mjs` исходящие 2 → 2; `projects/agent-kit/assets/task-flow/measure/night.mjs` исходящие 1 → 1; `projects/agent-kit/assets/task-flow/flow.js` исходящие 0 → 0; `projects/agent-kit/assets/checks/task-flow-script.mjs` исходящие 13 → 13; `projects/agent-kit/assets/hooks/turn-exit-guard.sh` исходящие 5 → 5; `projects/agent-kit/assets/hooks/dispatch.sh` исходящие 1 → 1; циклов нет; импортов мимо входа нет |
| Patterns | Facade — `projects/agent-kit/assets/hooks/night-call.sh:rt_night_call`: четырём проверкам нужен один ответ о ночи; dropped: копии поиска движка и профиля. Decorator — `projects/agent-kit/assets/checks/decide.mjs:atNight`: ответ таблицы оборачивается ночью, строки проверок не меняются; dropped: ночной текст рядом с каждой строкой `ask`. Information Expert — `projects/agent-kit/assets/task-flow/measure/night.mjs:current`: отпустит ли строка конца, знает измеритель ночи; dropped: второй разбор жалоб в выводе конца хода |
| Terms | нет новых: ночь, окно и отказ конца хода уже названы в спеке хода |
| Input | ответ решателя `ask`, `deny`, `allow` в событии перед вызовом, при остановке и из проверки git; ночь с моментом впереди и прошедшим, ночь по словам с записью и без, день, движок сломан или дольше предела; инструменты вопроса, входа и выхода из режима плана; событие разрешения на команду, на правку файла, на правку списка ночи, на выход из режима плана; запись разговора: служебная строка среды об обрыве после предыдущего запроса и до него, отзывы без неё, новый запрос уже в записи и ещё нет, записи нет; жалоба и запрет вопросов после приказа; файлы настроек: нет файла, без правил `ask`, с ними. SC-AK-2052, SC-AK-2053, SC-AK-2054, SC-AK-2055, SC-AK-2056, SC-AK-2057, SC-AK-2058, `projects/agent-kit/tests/decide.test.sh`, `projects/agent-kit/tests/night-ask-guard.test.sh`, `projects/agent-kit/tests/night-permission-guard.test.sh`, `projects/agent-kit/tests/turn-capped-notice.test.sh`, `projects/agent-kit/tests/turn-exit-guard-night.test.sh`, `tools/tests/kit-approval-guard.test.sh` |
| Bounds | днём все окна открываются как прежде; решения `allow` и `deny` днём и строки таблицы прежних проверок не меняются; проверка окна среды никогда не разрешает вызов, а только отказывает или молчит; ответы команд `stop`, `verdict`, `night-call` сохраняют свои поля; правила разрешений проверки не разбирают; счётчик и журнал отказов проверки конца хода остаются; новых сетевых адресов нет |
| Priority | надёжность дня: всё, что о ночи сказать нельзя, оставляет окно — сломанный движок, нет записи в ночи по словам |
| Budget | `projects/agent-kit/assets/hooks/night-call.sh` до 55; `projects/agent-kit/assets/hooks/night-permission-guard.sh` до 65; `projects/agent-kit/assets/hooks/turn-capped-notice.sh` до 75; `projects/agent-kit/assets/hooks/night-ask-guard.sh` до 65; `projects/agent-kit/assets/hooks/decide.sh` плюс 32; `projects/agent-kit/assets/checks/decide.mjs` плюс 24; `projects/agent-kit/assets/checks/decision-table.mjs` плюс 4; `projects/agent-kit/assets/checks/flow-verdict.mjs` плюс 28; `projects/agent-kit/assets/task-flow/measure/night.mjs` плюс 6; `projects/agent-kit/assets/task-flow/flow.js` плюс 4; `projects/agent-kit/assets/checks/task-flow-script.mjs` плюс 4; `projects/agent-kit/assets/hooks/turn-exit-guard.sh` плюс 10; `projects/agent-kit/assets/hooks/dispatch.sh` плюс 14; `.claude/hooks/kit-approval-guard.sh` до 95; `projects/agent-kit/tests/decide.test.sh` до 230; `projects/agent-kit/tests/night-ask-guard.test.sh` до 125; `projects/agent-kit/tests/night-permission-guard.test.sh` до 150; `projects/agent-kit/tests/turn-capped-notice.test.sh` до 120; `projects/agent-kit/tests/turn-exit-guard-night.test.sh` до 460; `tools/tests/kit-approval-guard.test.sh` до 135; `projects/agent-kit/tests/lib.sh` плюс 4; new code files: 5; new dependencies: 0 |

## След задачи

| What | Where |
| --- | --- |
| Engine (правится) | `projects/agent-kit/assets/checks/task-flow-script.mjs`, `projects/agent-kit/assets/checks/flow-verdict.mjs`, `projects/agent-kit/assets/task-flow/measure/night.mjs`, `projects/agent-kit/assets/task-flow/flow.js`, `projects/agent-kit/assets/task-flow/flow.md` |
| Guard (правится) | `projects/agent-kit/assets/hooks/night-call.sh`, `projects/agent-kit/assets/hooks/night-permission-guard.sh`, `projects/agent-kit/assets/hooks/turn-capped-notice.sh`, `projects/agent-kit/assets/hooks/night-ask-guard.sh`, `projects/agent-kit/assets/hooks/decide.sh`, `projects/agent-kit/assets/hooks/turn-exit-guard.sh`, `projects/agent-kit/assets/hooks/dispatch.sh`, `projects/agent-kit/assets/checks/decide.mjs`, `projects/agent-kit/assets/checks/decision-table.mjs`, `projects/agent-kit/assets/checks/decision-table.json`, `.claude/hooks/kit-approval-guard.sh` |
| Texts (правится) | `projects/agent-kit/assets/rules/autonomous-work.md`, `projects/agent-kit/assets/patterns/autonomous-work-run.md`, `projects/agent-kit/assets/commands/night.md`, `.claude/skills/autonomous-work/implementation.md`, `.claude/skills/kit-approval/` |
| Layout (правится) | `tools/`, `.claude/hooks/`, `.claude/settings.json`, `.claude/commands/night.md`, `.claude/skills/autonomous-work/`, `.claude/skills/autonomous-work-run/`, `.claude/rt-kit/push-inputs.json` |
| Specs (правится) | `docs/specs/agent-kit/turn-guards/`, `docs/specs/agent-kit/decision-table/`, `docs/specs/agent-kit/dispatch/` |
| Tests (правится) | `projects/agent-kit/tests/decide.test.sh`, `projects/agent-kit/tests/night-ask-guard.test.sh`, `projects/agent-kit/tests/night-permission-guard.test.sh`, `projects/agent-kit/tests/turn-capped-notice.test.sh`, `projects/agent-kit/tests/turn-exit-guard-night.test.sh`, `projects/agent-kit/tests/dispatch.test.sh`, `projects/agent-kit/tests/decision-table.test.sh`, `projects/agent-kit/tests/metric-events.test.sh`, `projects/agent-kit/tests/flow-step-guard.test.sh`, `projects/agent-kit/tests/flow-step-guard-lib.sh`, `projects/agent-kit/tests/lib.sh`, `tools/tests/kit-approval-guard.test.sh` |
| Plans (правится) | `docs/plans/intake-night-exit.md`, `docs/plans/intake-night-exit-findings.md` |

## Что считается сделанным

- Ночью ответ `ask` любой проверки пакета уходит отказом: он называет список, путь без слова владельца и
  откладывание задачи, говорит, что просьбы окна ниже ночью не действуют и строкой обхода отказ не снимается, и
  несёт текст окна. Днём, при сломанном или долгом движке и в ночи по словам без записи окно остаётся.
- Ночью окно разрешения среды отклоняется: отказ называет другой путь, список, откладывание, запрет повторять вызов
  в другой форме и то, как ночь кончает вернувшийся владелец. Выход из режима плана, вопрос и правка списка ночи
  проверкой не трогаются; днём, при сломанном и долгом движке она молчит; разрешить вызов она не может.
- Ночью вход в режим плана отказан; выход и дневной вход проходят.
- Проверка одобрения кита ночью отказывает и в ночи по словам; ночь с моментом отказана и при сломанном движке; в
  ночи по словам отказ не называет момента и строки «Автономно до:».
- Отказ конца хода ночью не велит задавать вопросы, не ждёт одобрения и не зовёт принести цену обхода; он говорит,
  куда идёт то, что ждёт владельца, и что неназванный внешний шаг ждёт в списке.
- Строка умолчания после жалобы на остановку или запрета вопросов не называет строку конца выходом и говорит, что
  сделать, чтобы она отпустила.
- Следующий ход после обрыва по отказам, о котором среда написала в записи разговора, начинается строкой о нём:
  время, состояние, шаг и число. Отзывы без служебной строки среды строки не дают, строка приходит один раз.
- Привязки спеки несут по строке на каждый живой вызов: без собеседника, в сессии владельца, обрыв по пределу.
- Команда ночи печатает правила `permissions.ask` из настроек пользователя, проекта, местных и управляемых, велит
  до ухода владельца выйти из режима плана и прорепетировать правку списка ночи.
- Таблица входов набора знает файлы, пришедшие из главной ветки.

## Этапы

### 1. Починка слияния главной ветки

- **Steps:**
    1. Таблица входов набора знает файлы главной ветки
       Check: `node tools/push-inputs.mjs verify > /dev/null 2>&1` → exit 0
- **Readiness sign:** проверка таблицы входов зелёная.
- **Verified by:** `node tools/push-inputs.mjs verify` — выходит с кодом 0.

### 2. Окна ночью

- **Steps:**
    1. Ответ ask ночью уходит отказом
       Check: `set -o pipefail; out="$(VERBOSE=1 bash projects/agent-kit/tests/decide.test.sh 2>&1)" || exit 1; for f in 'ночью ask уходит отказом' 'днём остаётся ask' 'ночь по словам отказывает' 'ночь по словам без записи оставляет окно' 'сломанный движок оставляет окно' 'долгий движок оставляет окно' 'каждая строка ask ночью отказывает' 'проверка SQL отказывает ночью' 'проверка документов отказывает ночью' 'отказ ночи несёт текст окна' 'отказ ночи называет список' 'отказ ночи называет путь без слова владельца' 'отказ ночи называет откладывание' 'просьбы окна названы недействующими' 'строка обхода названа запрещённой'; do grep -Eq " ok .*SC-AK-2052 — ${f}" <<<"$out" || exit 1; done` → exit 0
    2. Вход в режим плана ночью отказан
       Check: `set -o pipefail; out="$(VERBOSE=1 bash projects/agent-kit/tests/night-ask-guard.test.sh 2>&1)" || exit 1; for f in 'вход в режим плана ночью' 'вход в режим плана днём' 'выход из режима плана ночью' 'вход через диспетчер' 'отказ входа называет список'; do grep -Eq " ok .*SC-AK-2053 — ${f}" <<<"$out" || exit 1; done; jq -e '[.rows[] | select(.hook=="night-ask-guard.sh" and .action=="night_plan_mode")] | length == 1' projects/agent-kit/assets/checks/decision-table.json > /dev/null` → exit 0
    3. Окно разрешения среды ночью отклонено, проверки разложены и подключены
       Check: `set -o pipefail; out="$(VERBOSE=1 bash projects/agent-kit/tests/night-permission-guard.test.sh 2>&1)" || exit 1; for f in 'окно разрешения ночью отказано' 'окно разрешения днём не трогается' 'ночь по словам отказывает' 'сломанный движок оставляет окно' 'долгий движок оставляет окно' 'выход из режима плана проходит' 'вопрос проходит' 'правка списка ночи не трогается' 'отказ называет другой путь' 'отказ называет список' 'отказ называет откладывание' 'отказ запрещает повтор в другой форме' 'отказ называет конец ночи вернувшегося' 'отказ через диспетчер' 'отказ доходит при двух ветках' 'проверка ничего не разрешает'; do grep -Eq " ok .*SC-AK-2058 — ${f}" <<<"$out" || exit 1; done; test -f .claude/hooks/night-call.sh && test -f .claude/hooks/night-permission-guard.sh && jq -e '.hooks.PermissionRequest | length > 0' .claude/settings.json > /dev/null && bash projects/agent-kit/tests/decision-table.test.sh > /dev/null 2>&1 && bash projects/agent-kit/tests/metric-events.test.sh > /dev/null 2>&1` → exit 0
    4. Проверка одобрения кита видит ночь по словам
       Check: `set -o pipefail; out="$(VERBOSE=1 bash tools/tests/kit-approval-guard.test.sh 2>&1)" || exit 1; for f in 'a night declared by words refuses' 'a broken engine keeps the moment night refused' 'the words night refusal names no moment'; do grep -Eq " ok .*${f}" <<<"$out" || exit 1; done` → exit 0
- **Readiness sign:** ночью ни проверка пакета, ни проверка кита, ни среда окна не открывают.
- **Verified by:** `bash projects/agent-kit/tests/night-permission-guard.test.sh` — последняя строка «… ok, 0
  провалов».

### 3. Конец хода ночью

- **Steps:**
    1. Отказ конца хода ночью не зовёт владельца
       Check: `set -o pipefail; out="$(VERBOSE=1 bash projects/agent-kit/tests/turn-exit-guard-night.test.sh 2>&1)" || exit 1; for f in 'первый отказ ночью без вопроса' 'ожидание одобрения не названо' 'хвост отказа не зовёт владельца' 'в ночи по словам без слов хвост ночной' 'названо, куда идёт ждущее владельца' 'внешний шаг ждёт в списке' 'первый отказ днём как прежде'; do grep -Eq " ok .*SC-AK-2055 — ${f}" <<<"$out" || exit 1; done` → exit 0
    2. Строка умолчания не называет выход, который не отпускает
       Check: `set -o pipefail; out="$(VERBOSE=1 bash projects/agent-kit/tests/turn-exit-guard-night.test.sh 2>&1)" || exit 1; for f in 'после жалобы строка конца не названа выходом' 'после запрета вопросов строка конца не названа выходом' 'названо, что сделать, чтобы конец отпустил' 'без жалобы строка конца отпускает' 'в ночи с моментом строка конца отпускает'; do grep -Eq " ok .*SC-AK-2056 — ${f}" <<<"$out" || exit 1; done` → exit 0
    3. Следующий ход начинается строкой об обрыве по отказам
       Check: `set -o pipefail; out="$(VERBOSE=1 bash projects/agent-kit/tests/turn-capped-notice.test.sh 2>&1)" || exit 1; for f in 'следующий ход называет обрыв по отказам' 'строка несёт состояние, шаг, время и число' 'отзывы без строки среды, строки нет' 'строка приходит один раз' 'обрыв до прошлого запроса не повторяется' 'новый запрос уже в записи' 'строка доходит через диспетчер'; do grep -Eq " ok .*SC-AK-2054 — ${f}" <<<"$out" || exit 1; done; bash projects/agent-kit/tests/decision-table.test.sh > /dev/null 2>&1` → exit 0
- **Readiness sign:** ночной ход не получает совета спросить и мёртвого выхода, а конец по отказам подряд назван.
- **Verified by:** `bash projects/agent-kit/tests/turn-exit-guard.test.sh` — последняя строка «… ok, 0 провалов».

### 4. Тексты и разложенные копии

- **Steps:**
    1. Команда ночи печатает правила разрешений
       Check: `set -o pipefail; out="$(VERBOSE=1 bash projects/agent-kit/tests/turn-exit-guard-night.test.sh 2>&1)" || exit 1; for f in 'bash: правила ask всех файлов напечатаны' 'zsh: правила ask всех файлов напечатаны' 'bash: без файлов настроек тихо' 'zsh: без файлов настроек тихо'; do grep -Eq " ok .*SC-AK-2057 — ${f}" <<<"$out" || exit 1; done; grep -qF 'plan mode' projects/agent-kit/assets/commands/night.md && grep -qF 'edit of the morning list' projects/agent-kit/assets/commands/night.md` → exit 0
    2. Правило, паттерн, спеки и план эпика говорят то же
       Check: `a=projects/agent-kit/assets; d=docs/specs/agent-kit/turn-guards; grep -qF 'permissions.ask' $a/rules/autonomous-work.md && grep -qF 'is not repeated in another form' $a/rules/autonomous-work.md && grep -qF 'The plan mode is not entered' $a/rules/autonomous-work.md && grep -qF 'permissions.ask' $a/patterns/autonomous-work-run.md && grep -qF 'night-call.sh' .claude/skills/autonomous-work/implementation.md && grep -qF 'night-permission-guard.sh' $d/implementation.md && grep -qF 'turn-capped-notice.sh' $d/implementation.md && for n in 2052 2053 2054 2055 2056 2057 2058; do grep -q "### SC-AK-${n}" $d/scenarios.md || exit 1; done; grep -qF 'night-permission-guard.sh' docs/specs/agent-kit/decision-table/spec.md && grep -qF 'PermissionRequest' docs/specs/agent-kit/dispatch/spec.md && node tools/check-specs.mjs > /dev/null 2>&1 && node tools/check-file-size.mjs > /dev/null 2>&1` → exit 0
    3. Разложенные копии сходятся с пакетом
       Check: `test -f .claude/hooks/turn-capped-notice.sh && grep -q 'night-permission-guard' .claude/rt-kit/push-inputs.json && node tools/push-inputs.mjs verify > /dev/null 2>&1 && pnpm run -s agent-kit:check > /dev/null 2>&1` → exit 0
    4. Живые вызовы проверок записаны
       Check: `f=docs/specs/agent-kit/turn-guards/implementation.md; grep -qF 'Live call without a counterpart:' "$f" && grep -qF 'Live call in the owner session:' "$f" && grep -qF 'Live end of turn by the host cap:' "$f"` → exit 0
- **Readiness sign:** тексты, копии и настройки говорят о ночи без окон, а проверки вызваны вживую.
- **Verified by:** живые вызовы, каждый своей строкой в привязках спеки. Сессия без собеседника средой приложения
  (`$CLAUDE_CODE_EXECPATH`) при временном списке ночи в своём каталоге передачи зовёт команду, на которую нужно
  разрешение; засчитывается только текст самой проверки. Окно в сессии владельца проверяется по его слову окном:
  временное правило `ask` на безвредную команду, без списка окно есть, со списком вместо него отказ; ночь кончается
  правкой момента в списке, потом список и правило убраны. Временная сессия с всегда отказывающей проверкой
  остановки показывает служебную строку среды, по которой читает `turn-capped-notice.sh`. Вход в режим плана —
  сперва тем же входом через диспетчер, потом живым вызовом.

## Чего эта работа не делает

- Не разбирает правила разрешений и не видит окон мимо события разрешения: запрос сети из песочницы и диалог
  сервера инструментов остаются. Окна фоновой роли вживую не проверяются.
- Не трогает окно на правку списка ночи: если среда его откроет, ночь остановит. Команда ночи репетирует эту правку
  при владельце; список из защищённой папки переносит RT-3807.
- Не даёт ночью коммита у якоря закона: отказ проверки документов там велит карточка.
- Не отказывает окну выхода из режима плана: сессия, вошедшая в режим до ночи, открывает его, как сейчас.
- Не видит ночь без списка: приказ словами начинает ночь списком по правилу. Ночь по словам после другого
  сообщения владельца — день, и окна открываются.
- Не продолжает ход, который среда закончила по отказам подряд: строка приходит с первым новым запросом. Предел
  среды не поднимает.
- Не держит ход ночи, который стоит без окна: фоновая задача без уведомления, конец сценария при непустой очереди,
  ошибка вызова модели или исчерпанный предел, окно за порогом, упавший движок, молчащий хостинг.
- Не отпускает ночь по словам после жалобы без приказа: называет, что сделать.
- Не меняет общий хвост отказов вне конца хода, хвост проверки отметки записей приёмника этого дерева и тексты о
  работе без одобрения плана: это RT-3789.
- Не меняет запись вопроса, которую проверка границы эпика кладёт в журнал до решения.
