# Progress

## Where we stand

Rewritten by every session, not appended to.

- **State:** `задача-взята`
- **Stage:** 0 of 5 — план до одобрения
- **Done:** разбор и план редакции 23 после двадцать второго круга: метка своей задачи — шаг 2.8 до первой
  раскладки; любое окно неодобренной ветки требует доказательств для `H`, конец хода — роли после записи плана;
  `PLAN-DIFF` только от `qa-engineer` и только на ветке задачи; задачи, влитые в ветку эпика до хуков, — история;
  проверка 4.5 по первой линии; после двадцать третьего круга — любое окно неодобренной ветки без чтения
  отказано без слов, порядок шага 2.8 через отказ `plan-red`, разбор после разбора папки — из коммита
  после проверки правок — окна при плане вне коммита отказаны, шаг 2.8 начинается с отказа `plan-red` за
  отсутствие вызовов ролей, проверка 4.5 красная до кода
  после ревью владельца 03.12 — разделено: сверка кода с планом ушла в RT-3898, здесь окно, выход и метка
- **Next step:** те же три роли (продолжение их разговора) читают урезанный план, затем окно одобрения
- **PR:** not open yet

## Steps

The steps of the plan, all of them, with a mark each. Rewritten by every turn that moves the work.

- `[x]` done · `[>]` going on right now · `[ ]` not begun

Exactly one step carries `[>]`. The numbers and the names are copied from the plan and not
reworded: a check matches the two lists, and the turn exit guard counts what is not done yet.

- [x] 1.1 <name of the first step of the first stage>
- [>] 1.2 <name of the second step of the first stage>
- [ ] 2.1 <name of the first step of the second stage>

## Decisions along the way

- **<decision>** — <reason>. Affected stage of the plan: <number>.

<!-- «Цена» and «Отменено» are written before the set: `npm run task:archive` refuses without them. -->

- **Цена:** <what was paid for the decision and how it came out>
- **Отменено:** <each decision of the grill or of the progress the work cancelled and what replaced it, or «нет»>

## Sessions

### <date>

- <what was done, in numbers: files, commits, what is green>
- <what we stumbled on and what caught it>

## Handover of the session

Put together by a hook before the compaction of the context (auto).

**Working tree:** /Users/eyhenij/WebstormProjects/rt-tools
**Branch:** RT-3887-plan-roles-after-last-write

### Where we stand at the minute of the compaction

- **State:** `задача-взята`
- **Stage:** 0 of 5 — план до одобрения
- **Next step:** двадцать второй круг ролей, затем окно одобрения с планом в `preview` и вопросом о показе
- **PR:** not open yet

The progress in full — `docs/tasks/RT-3887-plan-roles-after-last-write/progress.md`; the plan lies next to it.

### Uncommitted

```
?? docs/plans/agent-decides-alone-findings.md
?? docs/plans/agent-decides-alone.md
?? docs/tasks/RT-3891-plan-edit-outside-file/
```

### Commits over the main branch

```
8ab28222a docs(rt:agent-kit): разбор и план RT-3887 — отпечаток плана, чтение ролями, сверка файлов ветки (RT-3887)
9d12d1554 docs: план эпика RT-3886 — код только по одобренному плану, сверка итога ролью, RT-3891 снята (RT-3886)
c0576f235 docs: план эпика RT-3886 заполнен — точки, состав из RT-3887 и выпуска (RT-3886)
a1ee5e8bc docs: эпик RT-3886 — одобрение плана только после чтения ролями его последней записи (RT-3886)
```

Written by a hook before the compaction of the context. Everything standing here is checked
against the tree: a handover retells what was written and describes the minute it was put together.
