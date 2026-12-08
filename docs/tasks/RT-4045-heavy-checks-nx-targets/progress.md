# Progress

## Where we stand

Rewritten by every session, not appended to.

- **State:** `<name from the state list of rule task-flow>`
- **Stage:** <number> of <total> — <name>
- **Done:** <briefly>
- **Next step:** <what is done first in the new session>
- **PR:** <number and state, or "not open yet">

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
**Branch:** RT-4045-heavy-checks-nx-targets

### Where we stand at the minute of the compaction

- **State:** `<name from the state list of rule task-flow>`
- **Stage:** <number> of <total> — <name>
- **Next step:** <what is done first in the new session>
- **PR:** <number and state, or "not open yet">

The progress in full — `docs/tasks/RT-4045-heavy-checks-nx-targets/progress.md`; the plan lies next to it.

### Uncommitted

```
 M .claude/rt-kit/assignments.md
?? docs/plans/judge-model-and-icon-font.md
?? docs/tasks/RT-4045-heavy-checks-nx-targets/
?? docs/tasks/RT-4046-one-affected-command/
?? docs/tasks/RT-4047-nightly-full-run/
```

### Commits over the main branch

```
8872b9ce7 docs(rt:message-bus): записи архива старше недели убраны (RT-4044)
b015a7928 docs(rt:message-bus): план эпика RT-4044 — выбор сценариев хуков по всему пакету
45fe8da3a docs(rt:message-bus): план эпика RT-4044 — признаки по замечаниям ролей
29e6e9e69 docs(rt:message-bus): план эпика RT-4044 — тесты идут только по затронутому
```

Written by a hook before the compaction of the context. Everything standing here is checked
against the tree: a handover retells what was written and describes the minute it was put together.
