# Plan

**Task:** RT-3887 · **Branch:** RT-3887-plan-roles-after-last-write
**Spec:** `docs/specs/agent-kit/turn-guards/`
**Behaviour:** changes

## Points

- **A:** одобрение плана держит только модель-судья; план, переписанный после чтения ролями, доходит до
  владельца непрочитанным.
- **This task reaches:** у действующего плана есть отпечаток; окно о плане, выход из режима плана и метка
  открываются, только когда роли пути запустили на этом отпечатке каноническое чтение, а `qa-engineer` —
  канонический запуск. Пока план не одобрен, любое окно без этих доказательств отказано. Окно одобрения
  показывает владельцу сам план. Сверка кода ветки с одобренным планом — задача RT-3898 того же выпуска.
- **Sign:** `bash projects/agent-kit/tests/plan-proof.test.sh` — каждая форма строки «Input» разобрана; срез
  RT-3866 и выход из режима плана без ролей отказаны.
- **Milestone G of the epic:** выпуск 0.44.0 с подключёнными проверками: `cd "$(mktemp -d)" && npm pack
  @rt-tools/agent-kit@0.44.0 >/dev/null && tar -xzf rt-tools-agent-kit-0.44.0.tgz && cd package/assets &&
  grep -qE '^# rt-hook: PreToolUse .*AskUserQuestion.*ExitPlanMode' hooks/plan-ask-guard.sh &&
  for f in task-flow/source/plan-text.mjs checks/plan-proof.mjs checks/plan-run.mjs checks/plan-commands.mjs;
  do test -f "$f" || exit 1; done` → exit 0.
- **Metric:** окна о плане и выходы из режима плана, прошедшие без доказательств для текущего отпечатка, — вниз.
  База (измерено 03.12): на `f652488b…` 9 окон о плане, одно отказано, 8 прошли — все 8 без чтения; и 1 выход
  в записи этой сессии. Цель: 0. Мера: `plan-ask-live.sh --count` за неделю, рядом — отказы по причинам.

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | `projects/agent-kit/assets/task-flow/source/plan-text.mjs:planHash`; `projects/agent-kit/assets/task-flow/source/plan-text.mjs:effectivePlan` — план коммита плана и строки замены хода работы; `projects/agent-kit/assets/task-flow/source/plan-text.mjs:LIFT` — шаблоны пересмотра из `flow-step.mjs` и `measure/design.mjs`. `projects/agent-kit/assets/task-flow/source/design.mjs` — порт отдаёт `LIFT`. `projects/agent-kit/assets/task-flow/source/records.mjs:approvalFault` — оба `H` метки равны действующим, старая метка — из списка; `projects/agent-kit/assets/task-flow/source/records.mjs:holdsRole`; `projects/agent-kit/assets/task-flow/source/records.mjs:roleReads`. `projects/agent-kit/assets/task-flow/source/session.mjs:roleRecords`. `projects/agent-kit/assets/checks/plan-proof.mjs:planProofFault` — гейт; `projects/agent-kit/assets/checks/plan-proof.mjs:planWindow` — окно о плане и точная форма. `projects/agent-kit/assets/checks/plan-run.mjs:runPlanText`. `projects/agent-kit/assets/checks/plan-commands.mjs:runPlanCommand` — `plan-read`, `plan-run`, `plan-window`, `plan-ask-call`, список старых меток. `projects/agent-kit/assets/checks/flow-plan.mjs:pathRoles`, `projects/agent-kit/assets/checks/flow-plan.mjs:runPlanRed`. `projects/agent-kit/assets/checks/flow-guard-run.mjs:guardContext` — `isRecord` с записями ролей. Хук `projects/agent-kit/assets/hooks/plan-ask-guard.sh` (окно и выход). `projects/agent-kit/assets/hooks/ask-judge.md` — окно точной формы с новым `H` не повтор, сообщение план не одобряет, роли пути — три |
| Dependencies | `plan-text.mjs` — источник: читает git через `source/git.mjs`; `records.mjs:approvalFault` берёт у него действующий `H`, вызывающие не меняются; `plan-proof.mjs` ничего не импортирует и судит аргументы; git и записи читают только источники и `plan-commands.mjs`; шаблоны `flow-step.mjs` и `measure/design.mjs` берут через порты источников; хук зовёт только `task-flow-script.mjs`; прочие связи — строка Coupling |
| Coupling | `projects/agent-kit/assets/task-flow/source/git.mjs` incoming 0 → 1, outgoing 0 → 0; `projects/agent-kit/assets/task-flow/source/plan-text.mjs` incoming 0 → 2, outgoing 0 → 1; `projects/agent-kit/assets/task-flow/source/design.mjs` incoming 0 → 0, outgoing 0 → 1; `projects/agent-kit/assets/task-flow/source/records.mjs` incoming 0 → 0, outgoing 2 → 3; `projects/agent-kit/assets/task-flow/measure/design.mjs` incoming 0 → 0, outgoing 1 → 1; `projects/agent-kit/assets/checks/plan-proof.mjs` incoming 0 → 2, outgoing 0 → 0; `projects/agent-kit/assets/checks/plan-run.mjs` incoming 0 → 1, outgoing 0 → 4; `projects/agent-kit/assets/checks/plan-commands.mjs` incoming 0 → 1, outgoing 0 → 3; `projects/agent-kit/assets/checks/task-flow-script.mjs` incoming 1 → 1, outgoing 13 → 14; `projects/agent-kit/assets/checks/flow-plan.mjs` incoming 2 → 3, outgoing 6 → 7; `projects/agent-kit/assets/checks/flow-step.mjs` incoming 5 → 6, outgoing 1 → 1; `projects/agent-kit/assets/checks/flow-guard-run.mjs` incoming 2 → 2, outgoing 1 → 1; cycles none; imports past the entry none |
| Patterns | Dependency Inversion — `projects/agent-kit/assets/checks/plan-proof.mjs:planProofFault`; гейт судится без файлов; dropped: разбор записей в гейте. Facade — `projects/agent-kit/assets/checks/plan-commands.mjs:runPlanCommand`; хук и `task-flow-script.mjs` зовут одну точку; dropped: команды в `task-flow-script.mjs`. Pure Fabrication — `projects/agent-kit/assets/checks/plan-run.mjs:runPlanText`; dropped: `measureSteps`, который читает план из коммита и пишет метки. Information Expert — `projects/agent-kit/assets/task-flow/source/plan-text.mjs:effectivePlan`; шаблоны пересмотра в одном месте; dropped: копии шаблонов |
| Terms | новых слов в глоссарии нет: «отпечаток», «действующий план» и формат ответа роли `PLAN-REVIEW` определены в спеке `plan-read` |
| Input | из PreToolUse AskUserQuestion и ExitPlanMode; записи сессии и ролей, `progress.md`, коммит плана. Формы — инварианты спеки `plan-read`: чтение и подделки, записи ролей, запуск и `dirty`, Modules, роли и `skip` с главной, лёгкий план, лёгкий план без `qa-engineer`, окно о плане и точная форма, любое окно неодобренной ветки (план вне коммита, рабочий план отличен от коммита, нет доказательств для `H`), ответ фоновой роли в записи `peer`, вывод из нескольких частей (не все прочитаны — отказ), вердикт роли `PLAN-REVIEW` (нет, `blockers`, `ok`), пересмотр этапа после одобрения меняет `H`, строка замены в рабочем файле без коммита, старая метка с первой строкой пересмотра, набранное «Одобряю» и «Другое», выход из режима плана (с доказательствами, без них, указателем), поломка, мера. Записи набор строит во временной папке. SC-AK-2124…SC-AK-2143, `projects/agent-kit/tests/plan-proof.test.sh`, `projects/agent-kit/tests/owner-waits-replay.test.sh`, `projects/agent-kit/tests/real-data/plan-ask-live.sh` |
| Bounds | `ROLES`, `rolesOfPlan`, `approvingEntry`, `measureSteps`, `isWriteCommand`, `write-targets.sh`, `tools/review-path.mjs`, `owner.mjs`, `measure/plan.mjs`, `flow-step-guard.sh`, `task-flow-guard.sh`, `flow-guard.mjs` не меняются; `flow-step.mjs` и `measure/design.mjs` меняют только источник шаблонов; фильтр одобрения стоит перед `approvingEntry`; набранное «Одобряю» метки больше не даёт — спека `flow-script` и SC-AK-1873 правятся; новых сетевых адресов нет |
| Priority | надёжность важнее скорости: ложный проход дороже ещё одного чтения; хук — 75 с и `# rt-hook-timeout: 120`; гейт читает готовые записи и не ждёт запуска роли (540 с) |
| Budget | `projects/agent-kit/assets/task-flow/source/plan-text.mjs` up to 110 lines; `projects/agent-kit/assets/task-flow/source/design.mjs` plus 3 (39 → 42); `projects/agent-kit/assets/task-flow/source/records.mjs` plus 70 (113 → 183); `projects/agent-kit/assets/task-flow/source/session.mjs` plus 40 (275 → 315); `projects/agent-kit/assets/task-flow/measure/design.mjs` plus 2 (269 → 271); `projects/agent-kit/assets/checks/flow-step.mjs` plus 1 (497 → 498); `projects/agent-kit/assets/checks/plan-proof.mjs` up to 220 lines; `projects/agent-kit/assets/checks/plan-run.mjs` up to 180 lines; `projects/agent-kit/assets/checks/plan-commands.mjs` up to 200 lines; `projects/agent-kit/assets/checks/flow-plan.mjs` plus 60 (375 → 435); `projects/agent-kit/assets/checks/flow-guard-run.mjs` plus 5 (122 → 127); `projects/agent-kit/assets/checks/task-flow-script.mjs` plus 15 (405 → 420); `projects/agent-kit/assets/hooks/plan-ask-guard.sh` up to 80 lines; `projects/agent-kit/tests/real-data/plan-ask-live.sh` up to 150 lines; `docs/specs/agent-kit/turn-guards/plan-read/scenarios.md` up to 160 lines; `.claude/skills/task-delivery-loop-run/SKILL.md` plus 1 (329 → 330); `projects/agent-kit/assets/hooks/ask-judge.md` plus 4 (139 → 143); new code files: 6; new dependencies: 0 |

## Task footprint

Копии раскладки названы своими ресурсами пакета.

| What | Where |
| --- | --- |
| Specs (правится) | `docs/specs/agent-kit/turn-guards/plan-read/spec.md`, `docs/specs/agent-kit/turn-guards/plan-read/scenarios.md`, `docs/specs/agent-kit/turn-guards/plan-read/implementation.md`, `docs/specs/agent-kit/turn-guards/flow-script/spec.md`, `docs/specs/agent-kit/turn-guards/flow-script/scenarios.md`, `docs/specs/agent-kit/turn-guards/flow-script/implementation.md`, `docs/specs/agent-kit/decision-table/spec.md`, `docs/specs/agent-kit/decision-table/scenarios.md` |
| Rules (правится) | `.claude/skills/task-delivery-loop-run/SKILL.md` |
| Code (правится) | `projects/agent-kit/assets/task-flow/source/plan-text.mjs`, `projects/agent-kit/assets/task-flow/source/design.mjs`, `projects/agent-kit/assets/task-flow/source/records.mjs`, `projects/agent-kit/assets/task-flow/source/session.mjs`, `projects/agent-kit/assets/task-flow/measure/design.mjs`, `projects/agent-kit/assets/checks/flow-step.mjs`, `projects/agent-kit/assets/checks/plan-proof.mjs`, `projects/agent-kit/assets/checks/plan-run.mjs`, `projects/agent-kit/assets/checks/plan-commands.mjs`, `projects/agent-kit/assets/checks/flow-plan.mjs`, `projects/agent-kit/assets/checks/flow-guard-run.mjs`, `projects/agent-kit/assets/checks/task-flow-script.mjs`, `projects/agent-kit/assets/checks/decision-table.json`, `projects/agent-kit/assets/hooks/plan-ask-guard.sh`, `projects/agent-kit/assets/agents/qa-engineer.md`, `projects/agent-kit/assets/agents/goal-critic.md`, `projects/agent-kit/assets/agents/product-strategist.md`, `projects/agent-kit/assets/hooks/ask-judge.md`, `projects/agent-kit/CHANGELOG.md` |
| Tests (правится) | `projects/agent-kit/tests/plan-proof.test.sh`, `projects/agent-kit/tests/fixtures/plan-proof/plan.md`, `projects/agent-kit/tests/real-data/plan-ask-live.sh`, `projects/agent-kit/tests/metric-events.test.sh`, `projects/agent-kit/tests/owner-waits-replay.test.sh`, `projects/agent-kit/tests/flow-approval.test.sh` |
| Tests и спеки старых меток (правятся, если покраснеют) | `projects/agent-kit/tests/flow-step-guard-lib.sh`, `projects/agent-kit/tests/flow-step-guard.test.sh`, `projects/agent-kit/tests/task-flow-script.test.sh`, `projects/agent-kit/tests/flow-doubles.mjs`, `projects/agent-kit/tests/flow-plan-forms.test.sh`, `projects/agent-kit/tests/flow-decision.test.sh`, `projects/agent-kit/tests/turn-replay-tree.sh`, `projects/agent-kit/tests/turn-replay.test.sh`, `projects/agent-kit/tests/turn-replay-lib.mjs`, `projects/agent-kit/tests/hooks-silent-pass.test.sh`, `projects/agent-kit/tests/hooks-broken-command.test.sh`, `projects/agent-kit/tests/hooks-time-limit.test.sh`, `projects/agent-kit/tests/turn-replay.expected.json`, `projects/agent-kit/tests/fixtures/owner-waits/2411-day.json`, `projects/agent-kit/tests/fixtures/turn-replay/1911-plan-approval-passes.json`, `projects/agent-kit/tests/fixtures/turn-replay/1911-approval-without-plan-held.json`, `projects/agent-kit/tests/fixtures/turn-replay/2033-plan-roles-mixed-zones.json`, `projects/agent-kit/tests/fixtures/turn-replay/2033-roles-of-other-task.json`, `projects/agent-kit/tests/fixtures/turn-replay/2034-approve-plan-key.json`, `projects/agent-kit/tests/fixtures/turn-replay/2411-morning-roles-after-1.json`, `projects/agent-kit/tests/fixtures/turn-replay/2411-morning-roles-after-2.json`, `docs/specs/agent-kit/turn-guards/spec.md`, `docs/specs/agent-kit/turn-guards/implementation.md` |
| Layout (правится) | `.claude/settings.json` |
| Read only | `projects/agent-kit/assets/hooks/write-targets.sh`, `projects/agent-kit/assets/task-flow/source/owner.mjs`, `projects/agent-kit/assets/task-flow/measure/plan.mjs` |

## What counts as done

- Сбылось то, что называет «This task reaches»; метка ложится только на выбранный вариант окна точной формы.
- Записи ролей нельзя написать; `plan-run` ничего не пишет; `skip` и `rolesOff` для хука плана читаются с
  главной (удаление хука из настроек ветки ловит RT-3898).
- Сломанная проверка отказывает выходу и окнам и не запирает ремонт.

## Stages

### 1. Измерения до кода и договорённость в спеке

- **Steps:**
    1. Ответ владельца о показе плана и измерение команд роли в режиме плана записаны
       Check: `grep -q 'Измерение до кода:\*\* preview — «Вижу план целиком»' docs/tasks/RT-3887-plan-roles-after-last-write/progress.md && grep -q 'Измерение до кода:\*\* режим плана' docs/tasks/RT-3887-plan-roles-after-last-write/progress.md` → exit 0
    2. Инварианты в подпапке спеки
       Check: `set -o pipefail; grep -oE 'SC-AK-21(2[4-9]|3[0-9]|4[0-3])' docs/specs/agent-kit/turn-guards/plan-read/scenarios.md | sort -u | wc -l` → >= 20
    3. Привязки, правка спеки `flow-script` и строка хука
       Check: `grep -q 'planProofFault' docs/specs/agent-kit/turn-guards/plan-read/implementation.md && grep -q 'plan-read' docs/specs/agent-kit/turn-guards/flow-script/spec.md && grep -q 'plan-ask-guard' docs/specs/agent-kit/decision-table/spec.md` → exit 0
    4. Ветка эпика с коммитом плана эпика отправлена из этой рабочей копии, а ветка задачи несёт его текст
       Check: `git fetch -q origin RT-3886-plan-approval-after-review && git diff --quiet origin/RT-3886-plan-approval-after-review -- docs/plans/plan-approval-after-review.md` → exit 0
- **Readiness sign:** каждая форма строки «Input» названа в каком-либо сценарии (один сценарий может
  держать несколько форм). Ответ «План обрезан» останавливает работу
  до кода: шаг 1.1 красный, план пересматривается.
- **Verified by:** `node tools/check-file-size.mjs` — без отказа. До этапа 3 ветка не отправляется:
  `check-specs` отказывает сценарии без наборов.

### 2. Отпечаток, гейт и команды

- **Steps:**
    1. Отпечаток действующего плана
       Check: `node -e "import('./projects/agent-kit/assets/task-flow/source/plan-text.mjs').then((m) => console.log(typeof m.effectivePlan))"` → `function`
    2. Гейт
       Check: `node -e "import('./projects/agent-kit/assets/checks/plan-proof.mjs').then((m) => console.log(typeof m.planProofFault))"` → `function`
    3. Каноническое чтение
       Check: `set -o pipefail; node projects/agent-kit/assets/checks/task-flow-script.mjs plan-read projects/agent-kit/tests/fixtures/plan-proof/plan.md | tail -1` → /^PLAN-END [0-9a-f]{64} 1\/1$/
    4. Канонический запуск без записей
       Check: `set -o pipefail; node projects/agent-kit/assets/checks/task-flow-script.mjs plan-run projects/agent-kit/tests/fixtures/plan-proof/plan.md | tail -1` → /^PLAN-RUN-END [0-9a-f]{64} 1\/1$/
    5. Роли пути
       Check: `node -e "import('./projects/agent-kit/assets/checks/flow-plan.mjs').then((m) => console.log(typeof m.pathRoles))"` → `function`
    6. Команда для хука окна
       Check: `node projects/agent-kit/assets/checks/task-flow-script.mjs plan-ask-call < /dev/null` → /"refuse":true/
    7. Метка с отпечатком у плана RT-3887: `plan-red` исходника отказал первому одобрению за отсутствие вызовов ролей, роли запустили `plan-read`/`plan-run` исходника пакета, окно точной формы, `plan-red` исходника
       Check: `grep -q '"planSha256"' .git/rt-kit/approval/RT-3887-plan-roles-after-last-write.json` → exit 0
- **Readiness sign:** пустой вход окна отказан; `git status --short` после шага 4 тот же; до шага 7
  `agent-kit:sync` не запускается: раскладка хука без метки отказала бы каждому окну.
- **Verified by:** `cd projects/agent-kit/assets && wc -l task-flow/source/plan-text.mjs task-flow/source/design.mjs task-flow/source/records.mjs task-flow/source/session.mjs task-flow/measure/design.mjs checks/flow-step.mjs checks/plan-*.mjs checks/task-flow-script.mjs checks/flow-plan.mjs` — числа в бюджете.

### 3. Хук, защита и наборы

- **Steps:**
    1. Хук окна и выхода
       Check: `test -x projects/agent-kit/assets/hooks/plan-ask-guard.sh` → exit 0
    2. Строка таблицы решений
       Check: `grep -q '"plan-ask-guard.sh"' projects/agent-kit/assets/checks/decision-table.json` → exit 0
    3. Набор гейта
       Check: `bash projects/agent-kit/tests/plan-proof.test.sh` → /, 0 провалов/
    4. Мера событий знает хук
       Check: `grep -q 'plan-ask-guard' projects/agent-kit/tests/metric-events.test.sh` → exit 0
    5. Повтор дня с записями ролей
       Check: `grep -q 'plan-read' projects/agent-kit/tests/owner-waits-replay.test.sh` → exit 0
    6. Новые пути защищены
       Check: `grep -q 'plan-ask-call' projects/agent-kit/assets/checks/task-flow-script.mjs && grep -q 'approval-legacy' projects/agent-kit/assets/checks/task-flow-script.mjs` → exit 0
    7. Судья окна: точная форма и три роли
       Check: `grep -q 'plan-window' projects/agent-kit/assets/hooks/ask-judge.md && ! grep -q 'both roles' projects/agent-kit/assets/hooks/ask-judge.md` → exit 0
- **Readiness sign:** каждая форма строки «Input» разобрана набором.
- **Verified by:** `bash projects/agent-kit/tests/decision-table.test.sh && bash projects/agent-kit/tests/owner-waits-replay.test.sh && bash projects/agent-kit/tests/flow-approval.test.sh && node tools/check-specs.mjs` → exit 0.

### 4. Роли и петля

- **Steps:**
    1. `qa-engineer` запускает `plan-run`
       Check: `grep -q 'plan-run' projects/agent-kit/assets/agents/qa-engineer.md` → exit 0
    2. `goal-critic` читает разбор каноническим чтением
       Check: `grep -q 'plan-read' projects/agent-kit/assets/agents/goal-critic.md` → exit 0
    3. `product-strategist` читает план каноническим чтением
       Check: `grep -q 'plan-read' projects/agent-kit/assets/agents/product-strategist.md` → exit 0
    4. Образец петли: окно и три роли
       Check: `grep -q 'plan-window' .claude/skills/task-delivery-loop-run/SKILL.md && ! grep -q 'both roles' .claude/skills/task-delivery-loop-run/SKILL.md` → exit 0
- **Readiness sign:** роль знает команду чтения и запуска, исполнитель — команду окна.
- **Verified by:** `node tools/check-file-size.mjs` — без превышений.

### 5. Выкладка и мера

- **Steps:**
    1. Хук разложен
       Check: `test -f .claude/hooks/plan-ask-guard.sh` → exit 0
    2. Журнал изменений
       Check: `grep -q 'plan-ask-guard' projects/agent-kit/CHANGELOG.md` → exit 0
    3. Живая пара (локальная): перед шагом роли пути запускают `plan-read` и `plan-run` на плане задачи
       Check: `bash projects/agent-kit/tests/real-data/plan-ask-live.sh --pair "$HOME/.claude/projects/-Users-eyhenij-WebstormProjects-rt-tools"` → exit 0
    4. База меры (локальная)
       Check: `bash projects/agent-kit/tests/real-data/plan-ask-live.sh --count "$HOME/.claude/projects/-Users-eyhenij-WebstormProjects-rt-tools/f652488b-d81b-4a98-9444-ed1bd1303a4b.jsonl"` → /unread: 8 of 8/
- **Readiness sign:** выложенный хук отказывает без доказательств и пропускает с ними.
- **Verified by:** `pnpm run -s agent-kit:check` → exit 0.

## What this work does not do

- Не сверяет код ветки с одобренным планом и не держит конец хода, отправку и ветку эпика: это RT-3898 того
  же выпуска.
- Не судит верность находок ролей, вердикта `PLAN-REVIEW` и утверждений плана о коде.
- Не держит пересказ плана в тексте хода без окна, подделку главной, запись записей сессии скриптом с
  вычисленным путём и запуск ролей программой хоста.
- Не выпускает пакет: выпуск 0.44.0 запускает владелец (план эпика, строка 2).
