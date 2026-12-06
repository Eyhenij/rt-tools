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

**Working tree:** /Users/eyhenij/WebstormProjects/rt-tools/.claude/worktrees/plan-approval
**Branch:** RT-3997-main-merge-repairs

### Where we stand at the minute of the compaction

- **State:** `<name from the state list of rule task-flow>`
- **Stage:** <number> of <total> — <name>
- **Next step:** <what is done first in the new session>
- **PR:** <number and state, or "not open yet">

The progress in full — `docs/tasks/RT-3997-main-merge-repairs/progress.md`; the plan lies next to it.

### Uncommitted

```
none
```

### Commits over the main branch

```
1f36aa40d docs(rt:agent-kit): план починок после слияния main — номера сценариев и версия плана в plan-drift (RT-3997)
1643d813e docs(rt:agent-kit): папка и разбор починок после слияния main в ветку эпика (RT-3997)
eb2936ab8 Merge remote-tracking branch 'origin/main' into RT-3991-plan-approval-from-main
9af8f5a3e [RT-3960] Окно одобрения плана — последним, после ролей и красных проверок, один раз на текст (#3996)
d49647548 docs(rt:agent-kit): запись архива окна одобрения последним, папка задачи разобрана (RT-3960)
e47544005 docs(rt:agent-kit): цена и отменённое в ходе работы (RT-3960)
882ac9767 docs(rt:agent-kit): ссылки на снятый черновик окна заменены словами (RT-3960)
0dbc2b089 docs(rt:agent-kit): второй круг ревью без находок, отказ от правки двойников (RT-3960)
dd0f97c84 test(rt:agent-kit): окно последним — правки после первого круга ревью (RT-3960)
bd7ba789a docs(rt:agent-kit): этапы отмечены, живая проверка окна (RT-3960)
5c16c9d29 feat(rt:agent-kit): окно о плане последним — после записи готовности, один раз на текст (RT-3960)
17883bf89 docs(rt:agent-kit): этап 2 отмечен проверкой (RT-3960)
43132db7d feat(rt:agent-kit): plan-red до окна пишет запись готовности, отметку — по ответу владельца (RT-3960)
30dd0ea38 docs(rt:agent-kit): этап 1 отмечен проверкой (RT-3960)
0e8ec090c feat(rt:agent-kit): набор ролей пути в одном месте и суд правки плана по держащей отметке (RT-3960)
2103b8a16 docs(rt:agent-kit): шаги плана в ходе работы после одобрения (RT-3960)
82fa77c5c docs(rt:agent-kit): шаги плана в ходе работы после одобрения (RT-3960)
b2091864c docs(rt:agent-kit): ход работы — решение о поле одобряющего ответа (RT-3960)
36f44b616 docs(rt:agent-kit): план после третьего чтения ролями (RT-3960)
a75bbcb01 docs(rt:agent-kit): план после второго чтения ролями (RT-3960)
```

Written by a hook before the compaction of the context. Everything standing here is checked
against the tree: a handover retells what was written and describes the minute it was put together.
