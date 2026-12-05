# План

**Задача:** RT-3953 · **Ветка:** RT-3953-cause-held-every-step
**Spec:** `docs/specs/agent-kit/turn-guards/plan-read/cause/`
**Behaviour:** changes
**Причина:** машина держит причину только при записи плана задачи и в окне эпика, и только по форме строки;
окно плана задачи, разбор просьбы, лёгкий путь, этап и ревью держатся текстом — слепое ревью PR #3952

## Точки

- **A:** строку причины судит только запись плана задачи инструментом и окно о плане эпика. Окно одобрения
  плана задачи её не зовёт; разбор просьбы её не несёт ни для одной проверки; ответ роли о прочтении плана
  причину не называет, и на лёгком пути, где план читает один `qa-engineer`, причину не называет никто; эпик с
  источником «RT-N» вместо пути разбора получает окно без того, чтобы роли назвали причину. Ответ
  `qa-engineer` о сверке итога с планом, который движок читает перед отправкой, не говорит, снята ли причина. О
  причине говорят 2 роли из 13. План самого эпика RT-3913 строки причины не несёт. Закон о ходе работы весит
  23970 знаков из 24000 и уложен в предел срезкой доводов чужих статей.
- **Эта задача доводит до:** окно о плане задачи и выход из режима плана отказаны без строки причины в плане и в
  разборе просьбы. Окно о любом плане стоит только когда ответ каждой роли пути, прочитавшей план или разбор,
  называет причину строкой «Cause:». Отправка ветки стоит только когда ответ `qa-engineer` о сверке итога с
  планом говорит, как снята причина. Семь ролей, читающих план и принимающих работу, сверяют её с причиной. План
  эпика несёт строку причины. Статьи об эпике — в законе об эпиках, срезанные доводы возвращены, оба закона в
  пределе.
- **Признак:** `bash projects/agent-kit/tests/cause-steps.test.sh` — SC-AK-2269…SC-AK-2272 с 0 провалов;
  наборы `plan-proof`, `plan-revised`, `owner-waits-replay`, `plan-drift` — 0 провалов; `node
  tools/check-file-size.mjs` — 0.
- **Веха G эпика:** выпуск пакета с законом и механизмами эпика RT-3913, поднятый в деревьях; эта задача —
  точка B3b плана эпика.
- **Мера:** нет: окно плана задачи и ответы ролей не требовали причины — поломка, мера эпика меряется после
  выпуска.

## Решение

| Part | What is chosen |
| --- | --- |
| Modules | `projects/agent-kit/assets/checks/flow-decision.mjs:causeProblem` — третий довод `{ whole }`: строка причины ищется во всём тексте, а не в шапке, для разбора просьбы; `projects/agent-kit/assets/checks/plan-proof.mjs:planProofFault` — ответ роли с вердиктом ok без строки «Cause:»/«Причина:» с текстом, не заглушкой `<…>`, — не доказательство, подсказка просит строку; довод `{ cause }` выключает требование для списка старых меток; `projects/agent-kit/assets/checks/plan-commands.mjs:planAsk` — ветка задачи и выход из режима плана зовут `causeProblem` для плана и для разбора, когда разбор есть, до доказательств чтения; `listLegacy` зовёт `planProofFault` с `{ cause: false }`; `projects/agent-kit/assets/checks/plan-drift.mjs:diffProofFault` — ответ `PLAN-DIFF … match` без строки «Cause removed:»/«Причина снята:» — отказ отправки |
| Dependencies | `flow-decision.mjs` новых импортов не берёт; `plan-proof.mjs` и `plan-drift.mjs` остаются без импортов; `plan-commands.mjs` берёт уже взятый `causeProblem` из `flow-decision.mjs` |
| Coupling | `projects/agent-kit/assets/checks/flow-decision.mjs` исходящие 1 → 1; `projects/agent-kit/assets/checks/plan-proof.mjs` исходящие 0 → 0; `projects/agent-kit/assets/checks/plan-commands.mjs` исходящие 5 → 5; `projects/agent-kit/assets/checks/plan-drift.mjs` исходящие 0 → 0; `projects/agent-kit/tests/plan-proof.test.sh` исходящие 1 → 1; `projects/agent-kit/tests/plan-revised.test.sh` исходящие 1 → 1; `projects/agent-kit/tests/owner-waits-replay.test.sh` исходящие 2 → 2; `projects/agent-kit/tests/plan-drift.test.sh` исходящие 2 → 2; `projects/agent-kit/tests/cause-steps.test.sh` исходящие 0 → 3 |
| Patterns | Information Expert — `projects/agent-kit/assets/checks/plan-proof.mjs:planProofFault`: ответ роли уже разбирает `verdictOf`; отброшено: второй проход по записям в `plan-commands.mjs`. Information Expert — `projects/agent-kit/assets/checks/plan-drift.mjs:diffProofFault`: ответ о сверке итога уже читает он; отброшено: новый модуль записи кругов ревью. Information Expert — `projects/agent-kit/assets/checks/flow-decision.mjs:causeProblem`: строку причины разбирает один модуль; отброшено: копия разбора для разбора просьбы |
| Terms | причина — что сломано в корне, с источником; разбор просьбы — `grill.md` папки задачи; ответ роли — запись роли с вердиктом `PLAN-REVIEW <H> ok` или `PLAN-DIFF <D> <H> match`; слова стоят в законе о ходе работы и в RT-3914 |
| Input | окно о плане задачи и выход из режима плана: план без строки причины — отказ; разбор без строки «**Cause:**»/«**Причина:**» с источником — отказ; разбора нет (главная ветка, ветка эпика, ветка без папки) — разбор не судится; план с меткой одобрения не судится. Ответ роли о плане или разборе: «PLAN-REVIEW <H> ok» без строки «Cause: …» или со строкой-заглушкой — отказ с подсказкой, со строкой — доказательство; так для `qa-engineer` на лёгком пути, для `goal-critic` о разборе и для ролей эпика с источником «RT-N»; так же судят `plan-red`, пересмотр после одобрения и метка эпика; список старых меток — без требования. Ответ «PLAN-DIFF … match» без строки «Cause removed: …» — отказ отправки. Планы RT-3936…RT-3938, которые ещё ждут окна, получат строку причины в своих задачах. Новые: SC-AK-2269…SC-AK-2272, `projects/agent-kit/tests/cause-steps.test.sh` |
| Bounds | одобренный план не судится; старые метки одобрения не теряют одобрения; запись плана судит строку причины, как после RT-3914; правоту причины и совпадение строк плана и разбора судят роли; закон без путей; число законов растёт на один, правило `epic-flow`, образец `epic-flow-declare` и спека пакета называют новый закон; правка плана эпика снова открывает окно эпика, и роли пути читают разбор его источника |
| Priority | простота над охватом: машина требует причину в разборе, плане, каждом ответе роли о плане и в ответе о сверке итога; правоту судят роли |
| Budget | `projects/agent-kit/assets/checks/flow-decision.mjs` до 194; `projects/agent-kit/assets/checks/plan-proof.mjs` до 172; `projects/agent-kit/assets/checks/plan-commands.mjs` до 236; `projects/agent-kit/assets/checks/plan-drift.mjs` до 304; `projects/agent-kit/tests/plan-proof.test.sh` до 480; `projects/agent-kit/tests/plan-revised.test.sh` плюс 2; `projects/agent-kit/tests/owner-waits-replay.test.sh` плюс 2; `projects/agent-kit/tests/plan-drift.test.sh` плюс 4; копии в `tools/` на строку длиннее источника; new code files: 0 — a test suite is not counted; new dependencies: 0 |

## Task footprint

| What              | Where |
| ----------------- | ----- |
| Specs (правится)  | `docs/specs/agent-kit/turn-guards/plan-read/cause/spec.md`, `docs/specs/agent-kit/turn-guards/plan-read/cause/scenarios.md`, `docs/specs/agent-kit/turn-guards/plan-read/cause/implementation.md`, `docs/specs/agent-kit/spec.md` |
| Laws (правится)   | `projects/agent-kit/assets/laws/work-conduct.md`, `projects/agent-kit/assets/laws/epics.md`, `docs/constitution/work-conduct.md`, `docs/constitution/epics.md` |
| Rules (правится)  | `projects/agent-kit/assets/rules/epic-flow.md`, `projects/agent-kit/assets/patterns/epic-flow-declare.md`, `projects/agent-kit/assets/agents/product-strategist.md`, `projects/agent-kit/assets/agents/goal-critic.md`, `projects/agent-kit/assets/agents/qa-engineer.md`, `projects/agent-kit/assets/agents/project-manager.md`, `projects/agent-kit/assets/agents/spec-critic.md`, `projects/agent-kit/assets/agents/spec-writer.md`, `projects/agent-kit/assets/agents/business-analyst.md`, `.claude/skills/epic-flow/SKILL.md`, `.claude/skills/epic-flow-declare/SKILL.md`, `.claude/agents/product-strategist.md`, `.claude/agents/goal-critic.md`, `.claude/agents/qa-engineer.md`, `.claude/agents/project-manager.md`, `.claude/agents/spec-critic.md`, `.claude/agents/spec-writer.md`, `.claude/agents/business-analyst.md` |
| Code (правится)   | `projects/agent-kit/assets/checks/flow-decision.mjs`, `projects/agent-kit/assets/checks/plan-proof.mjs`, `projects/agent-kit/assets/checks/plan-commands.mjs`, `projects/agent-kit/assets/checks/plan-drift.mjs`, `projects/agent-kit/tests/cause-steps.test.sh`, `projects/agent-kit/tests/plan-proof.test.sh`, `projects/agent-kit/tests/plan-revised.test.sh`, `projects/agent-kit/tests/owner-waits-replay.test.sh`, `projects/agent-kit/tests/plan-drift.test.sh`, `projects/agent-kit/CHANGELOG.md`, `tools/flow-decision.mjs`, `tools/plan-proof.mjs`, `tools/plan-commands.mjs`, `tools/plan-drift.mjs` |
| Plans (правится)  | `docs/plans/cause-not-symptom.md` |

## What counts as done

- Окно о плане задачи и выход из режима плана отказаны без строки причины в плане и в разборе.
- Окно о любом плане стоит только когда ответ каждой роли пути называет причину строкой «Cause:».
- Отправка стоит только когда ответ о сверке итога с планом говорит, как снята причина.
- Семь ролей сверяют работу с причиной; план эпика RT-3913 несёт строку причины, и его окно её принимает.
- Статьи об эпике стоят в законе об эпиках; доводы, срезанные RT-3914, возвращены; оба закона в пределе длины.

## Stages

### 1. Движок

- **Steps:**
    1. Строка причины разбора просьбы
       Check: `node --input-type=module -e "const m = await import('./projects/agent-kit/assets/checks/flow-decision.mjs'); console.log(m.causeProblem('# G\n\n## A\n\n**Cause:** x broke — #1\n', () => true, { whole: true }))"` → `null`
    2. Окно плана задачи судит причину плана и разбора
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/cause-steps.test.sh 2>&1 | grep -cE 'ok .*SC-AK-22(69|70)'` → >= 4
    3. Ответ роли о плане называет причину
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/cause-steps.test.sh 2>&1 | grep -c 'ok .*SC-AK-2271'` → >= 3
    4. Ответ о сверке итога называет снятую причину
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/cause-steps.test.sh 2>&1 | grep -c 'ok .*SC-AK-2272'` → >= 2
    5. Наборы с ответами ролей
       Check: `set -o pipefail; grep -lE 'Cause( removed)?: ' projects/agent-kit/tests/plan-proof.test.sh projects/agent-kit/tests/plan-revised.test.sh projects/agent-kit/tests/owner-waits-replay.test.sh projects/agent-kit/tests/plan-drift.test.sh | wc -l | tr -d ' '` → = 4
- **Readiness sign:** окно о плане без причины в плане, в разборе или в ответе роли отказано; отправка без снятой причины отказана.
- **Verified by:** `bash projects/agent-kit/tests/cause-steps.test.sh`, `plan-proof.test.sh`, `plan-revised.test.sh`, `owner-waits-replay.test.sh`, `plan-drift.test.sh` — 0 провалов.

### 2. Тексты, закон, план эпика

- **Steps:**
    1. Роли сверяют работу с причиной
       Check: `set -o pipefail; grep -l 'the cause line' projects/agent-kit/assets/agents/product-strategist.md projects/agent-kit/assets/agents/goal-critic.md projects/agent-kit/assets/agents/qa-engineer.md projects/agent-kit/assets/agents/project-manager.md projects/agent-kit/assets/agents/spec-critic.md projects/agent-kit/assets/agents/spec-writer.md projects/agent-kit/assets/agents/business-analyst.md | wc -l | tr -d ' '` → = 7
    2. Закон об эпиках
       Check: `grep -c '^- \*\*' projects/agent-kit/assets/laws/epics.md` → >= 10
    3. Доводы закона о ходе работы возвращены
       Check: `set -o pipefail; cat projects/agent-kit/assets/laws/work-conduct.md projects/agent-kit/assets/laws/epics.md | grep -cE 'silently — by saying otherwise|one card out of ten'` → = 2
    4. План эпика несёт строку причины
       Check: `node --input-type=module -e "const m = await import('./projects/agent-kit/assets/checks/flow-decision.mjs'); const fs = await import('node:fs'); console.log(m.causeProblem(fs.readFileSync('docs/plans/cause-not-symptom.md', 'utf8'), fs.existsSync))"` → `null`
- **Readiness sign:** роли, закон об эпиках и план эпика говорят о причине; законы в пределе.
- **Verified by:** `pnpm run agent-kit:check` — «разложенное сходится»; `node tools/check-file-size.mjs` — код 0.

### 3. Сценарии и журнал

- **Steps:**
    1. Сценарии подобласти строки причины
       Check: `grep -cE '^### SC-AK-22(69|70|71|72)' docs/specs/agent-kit/turn-guards/plan-read/cause/scenarios.md` → = 4
    2. Журнал пакета
       Check: `grep -c 'Причину держит машина на каждом шаге' projects/agent-kit/CHANGELOG.md` → = 1
- **Readiness sign:** сценарии стоят, журнал назван.
- **Verified by:** `pnpm run check:specs` — код 0.

## What this work does not do

- Не судит правоту причины и совпадение строки плана со строкой разбора: их судят роли.
- Не требует причины у одобренных планов и старых меток одобрения.
- Не судит разбор при записи плана: `flow-plan.mjs` стоит у предела длины, разбор судит окно.
- Проверка языка строк чата — не эта задача.
- RT-3936, RT-3937, RT-3938, RT-3947 — своими задачами эпика.
