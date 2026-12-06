# Progress

## Where we stand

Rewritten by every session, not appended to.

- **State:** `этапы-кончились`
- **Stage:** 3 of 3 — Спека, правила и тексты эпика
- **Done:** все шаги 1.1–3.5 отмечены движком
- **Next step:** живая проверка и первый круг ревью
- **PR:** not open yet

## Steps

- `[x]` done · `[>]` going on right now · `[ ]` not begun

- [x] 1.1 Три строки RT-3964 в `plan-claims.mjs:ROWS` рядом со строкой занятого номера
- [x] 1.2 `runLimitMs` с главной ветки и `checkRunner`: наборы Input одновременно и один раз, проверки шагов читают их вывод
- [x] 1.3 `plan-red` идёт через `checkRunner` и отказывает красному запуску дольше предела
- [x] 2.1 Источник текста плана: `git.mjs:lastChangedBy`, `plan-text.mjs:planTextAt`, `records.mjs:approvalFault` по отпечатку текста, путь старых отметок без `currentOf`, набор `approval-holds`
- [x] 2.2 Шаг, этап, контекст стража и измерители читают последнюю правку plan.md, строки замены старой проверки сбрасываются
- [x] 2.3 Окно, `plan-red` и `plan-drift` судят текст плана, `plan-red` после правки идёт на дереве начала работы, `revisedMark` снят, `ownerRevisions` зовёт страж
- [x] 3.1 Поддомен `plan-read/plan-claims`: заголовки сценариев заявлений, SC-AK-2188 переезжает заголовком
- [x] 3.2 Сценарии и статьи переноса в `plan-read` и `push-ready`; SC-AK-2190 и SC-AK-2191 сняты
- [x] 3.3 Правила `task-flow-plan` и словарь о тексте плана, SC-AK-1721 в `flow-script/step-mark`
- [x] 3.4 Тексты эпика на `main`: план эпика с новым составом, разбор правил, два черновика и две записи архива
- [x] 3.5 Копии совпадают с пакетом, четыре набора плана кончаются без провалов

## Decisions along the way

- **Сценарии SC-AK-2136, SC-AK-2137 и SC-AK-2138 меняют смысл вместе с SC-AK-1721** — находка QA второго
  чтения. Строка хода работы и правка разбора больше не снимают отметку, поэтому их случаи в
  `plan-proof.test.sh` и заголовки в `plan-read/scenarios.md` правятся на шаге 3.2. Набор `plan-proof` держит
  `agent-kit:hooks`. Affected stage of the plan: 2, 3.
- **Поле ветки в плане эпика на `main` не называет ветку этой задачи** — находка QA: `plan-epic.mjs:epicPlanOf`
  читает план под `docs/plans/` как план эпика, если его поле ветки совпадает с текущей веткой. Affected stage
  of the plan: 3.
- **Проверка «отметка без пути плана» идёт только для отметок с `planSha256`** — иначе отметки старой формы в
  наборах, которые держит Bounds, будут отказаны. Affected stage of the plan: 2.
- **Цена:** два круга ревью сверх плана. Первый — набор `plan-handed` (SC-AK-2274), поиск вызывающих в
  `plan-claims` 102 с → 20 с, страж хода работы, путь RT-3942. Второй — отказ `plan-drift` за файл вне
  плана. Плюс поддомен `plan-read/plan-drift`: файл сценариев `plan-read` вырос до 524 строк при пределе 500.
- **Отменено:** нет.
- **Файл добавлен:** `docs/specs/agent-kit/push-ready/scenarios.md` — шаг 3.2: след плана назвал каталог, `plan-drift` берёт только пути файлов.
- **Файл добавлен:** `docs/specs/agent-kit/push-ready/spec.md` — шаг 3.2, та же причина.
- **Файл добавлен:** `docs/specs/agent-kit/turn-guards/flow-script/decision/implementation.md` — шаг 3.3, та же причина.
- **Файл добавлен:** `docs/specs/agent-kit/turn-guards/flow-script/decision/spec.md` — шаг 3.3, та же причина.
- **Файл добавлен:** `docs/specs/agent-kit/turn-guards/flow-script/implementation.md` — шаг 3.3, та же причина.
- **Файл добавлен:** `docs/specs/agent-kit/turn-guards/flow-script/scenarios.md` — шаг 3.3, та же причина.
- **Файл добавлен:** `docs/specs/agent-kit/turn-guards/flow-script/spec.md` — шаг 3.3, та же причина.
- **Файл добавлен:** `docs/specs/agent-kit/turn-guards/flow-script/step-mark/implementation.md` — шаг 3.3, та же причина.
- **Файл добавлен:** `docs/specs/agent-kit/turn-guards/flow-script/step-mark/scenarios.md` — шаг 3.3, та же причина.
- **Файл добавлен:** `docs/specs/agent-kit/turn-guards/flow-script/step-mark/spec.md` — шаг 3.3, та же причина.
- **Файл добавлен:** `docs/specs/agent-kit/turn-guards/plan-read/implementation.md` — шаг 3.2, та же причина.
- **Файл добавлен:** `docs/specs/agent-kit/turn-guards/plan-read/plan-claims/implementation.md` — шаг 3.1, та же причина.
- **Файл добавлен:** `docs/specs/agent-kit/turn-guards/plan-read/plan-claims/scenarios.md` — шаг 3.1, та же причина.
- **Файл добавлен:** `docs/specs/agent-kit/turn-guards/plan-read/plan-claims/spec.md` — шаг 3.1, та же причина.
- **Файл добавлен:** `docs/specs/agent-kit/turn-guards/plan-read/scenarios.md` — шаг 3.2, та же причина.
- **Файл добавлен:** `docs/specs/agent-kit/turn-guards/plan-read/spec.md` — шаг 3.2, та же причина.
- **Файл добавлен:** `docs/specs/agent-kit/turn-guards/plan-read/handed/scenarios.md` — ревью: SC-AK-2274 о правке plan.md, строка пересмотра отпечаток не меняет.
- **Файл добавлен:** `docs/specs/agent-kit/turn-guards/plan-read/handed/spec.md` — ревью, та же причина.
- **Файл добавлен:** `projects/agent-kit/tests/plan-handed.test.sh` — ревью, та же причина.
- **Файл добавлен:** `docs/specs/agent-kit/turn-guards/plan-read/plan-drift/spec.md` — сценарии plan-drift ушли в свой поддомен: `plan-read/scenarios.md` вырос за предел длины.
- **Файл добавлен:** `docs/specs/agent-kit/turn-guards/plan-read/plan-drift/scenarios.md` — та же причина.
- **Файл добавлен:** `docs/specs/agent-kit/turn-guards/plan-read/plan-drift/implementation.md` — та же причина.
- **Файл добавлен:** `projects/agent-kit/assets/pitfalls/task-flow-plan.md` — ревью: замена проверки идёт в окно владельца только для шага строки признака или чтения папки задачи, роли её не читают.
- **Файл добавлен:** `.claude/skills/task-flow-plan/pitfalls.md` — разложенная копия, та же причина.

## Sessions

### 2026-12-06

- Ветка от `main`, папка и разбор — 09057217d, план — 7c18f14e7. План прочитали три роли в два круга: в
  первом 5 блокеров, во втором все ok. Владелец одобрил план, `plan-red` записал отметку.
- Окно сначала показывало шаблон плана: движок `main` берёт текст из коммита, который добавил plan.md.
  Неотправленная ветка пересобрана так, что plan.md входит своим коммитом. Этот дефект и переносит этап 2.
- Этап 2 перенесён, движок отметил шаги 1.1–2.3. Наборы плана — 0 провалов, `agent-kit:check` проходит.
- Этап 3: спека, правило, словарь и тексты эпика на `main`; движок отметил шаги 3.1–3.5.
- Живая проверка на этой ветке, `records.mjs:approvalFault` по настоящей отметке: после плана 8 коммитов
  progress и grill, отметка держится. Отметка новой формы с отпечатком этого текста держится, с отпечатком
  другого текста — отказ «the plan text changed after the approval». Отметка прежней формы с коммитом до
  плана — тот же отказ. `flow-step-guard` — 134 ok, 0 провалов.
