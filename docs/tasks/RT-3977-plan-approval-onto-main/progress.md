# Progress

## Where we stand

Rewritten by every session, not appended to.

- **State:** `этап-идёт`
- **Stage:** 3 of 3 — Спека, правила и тексты эпика
- **Done:** этапы 1 и 2, шаги 1.1–2.3 отмечены движком
- **Next step:** шаг 3.1 — поддомен `plan-read/plan-claims`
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

## Sessions

### 2026-12-06

- Ветка от `main`, папка и разбор — 09057217d, план — 7c18f14e7. План прочитали три роли в два круга: в
  первом 5 блокеров, во втором все ok. Владелец одобрил план, `plan-red` записал отметку.
- Окно сначала показывало шаблон плана: движок `main` берёт текст из коммита, который добавил plan.md.
  Неотправленная ветка пересобрана так, что plan.md входит своим коммитом. Этот дефект и переносит этап 2.
- Этап 2 перенесён, движок отметил шаги 1.1–2.3. Наборы плана — 0 провалов, `agent-kit:check` проходит.

## Handover of the session

Put together by a hook before the compaction of the context (auto).

**Working tree:** /Users/eyhenij/WebstormProjects/rt-tools/.claude/worktrees/plan-approval
**Branch:** RT-3977-plan-approval-onto-main

### Where we stand at the minute of the compaction

- **State:** `этап-идёт`
- **Stage:** 3 of 3 — Спека, правила и тексты эпика
- **Next step:** шаг 3.1 — поддомен `plan-read/plan-claims`
- **PR:** not open yet

The progress in full — `docs/tasks/RT-3977-plan-approval-onto-main/progress.md`; the plan lies next to it.

### Uncommitted

```
 M docs/tasks/RT-3977-plan-approval-onto-main/progress.md
?? docs/archive/RT-3959-approval-holds-plan-text.md
?? docs/archive/RT-3964-plan-claims-mechanics.md
?? docs/plans/plan-approval-once-findings.md
?? docs/plans/plan-approval-once.md
?? docs/specs/agent-kit/proposed/
```

### Commits over the main branch

```
f06de845a docs(rt:agent-kit): правило task-flow-plan и словарь о тексте плана, SC-AK-1721 в step-mark (RT-3977)
d02d01c48 docs(rt:agent-kit): сценарии и статьи переноса в plan-read и push-ready (RT-3977)
8d19a5d85 docs(rt:agent-kit): поддомен plan-read/plan-claims, SC-AK-2188 переезжает заголовком (RT-3977)
534db5c2d docs(rt:agent-kit): ход работы: этап 3 начат (RT-3977)
ad1bb69ce docs(rt:agent-kit): шаги 1.1–2.3 отмечены движком (RT-3977)
60306304d feat(rt:agent-kit): окно, plan-red и plan-drift судят текст плана, revisedMark снят (RT-3977)
bf4e63356 feat(rt:agent-kit): шаг, этап и измерители читают последнюю правку plan.md (RT-3977)
07b2039ae feat(rt:agent-kit): отметку одобрения держит текст plan.md последней правки (RT-3977)
1e95266be feat(rt:agent-kit): plan-red запускает проверки через checkRunner под пределом запуска (RT-3977)
1bd570264 docs(rt:agent-kit): разбор: RT-3977 — первая задача пересобранного эпика, механика ролей первой (RT-3977)
fd5ec0fb1 feat(rt:agent-kit): предел запуска с главной ветки, наборы Input один раз через checkRunner (RT-3977)
ae0f7bf4d feat(rt:agent-kit): три строки заявлений плана рядом со строкой занятого номера (RT-3977)
f610f0760 docs(rt:agent-kit): ход работы переноса одобрения плана, шаги плана (RT-3977)
7c18f14e7 docs(rt:agent-kit): план переноса одобрения плана на код main (RT-3977)
09057217d docs(rt:agent-kit): папка и разбор переноса одобрения плана на код main, строка копии (RT-3977)
```

Written by a hook before the compaction of the context. Everything standing here is checked
against the tree: a handover retells what was written and describes the minute it was put together.
