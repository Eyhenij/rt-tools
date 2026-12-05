# Progress

## Where we stand

Rewritten by every session, not appended to.

- **State:** `договорённость-записана`
- **Stage:** 0 — план не записан
- **Done:** разбор записан
- **Next step:** план, самопроверка, чтение ролями, окно одобрения
- **PR:** ещё не открыт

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
**Branch:** RT-3934-close-engine-defects

### Where we stand at the minute of the compaction

- **State:** `<name from the state list of rule task-flow>`
- **Stage:** <number> of <total> — <name>
- **Next step:** <what is done first in the new session>
- **PR:** <number and state, or "not open yet">

The progress in full — `docs/tasks/RT-3934-close-engine-defects/progress.md`; the plan lies next to it.

### Uncommitted

```
?? docs/tasks/RT-3934-close-engine-defects/
```

### Commits over the main branch

```
82268d9b4 [RT-3935] Запуск плана кончается за 150 с и называет место предела; пишущие подкоманды gh pr (#3945)
2cc92e4bd test(rt:agent-kit): сценарий предела печатает строку, а не логическое значение с цветом под nx (RT-3935)
ea768ef7c docs: папка RT-3935 разобрана в запись архива (RT-3935)
e27dab401 docs: ход работы RT-3935 — круги ревью, цена, отменённое (RT-3935)
e42f83322 fix(rt:agent-kit): значение -R в кавычках и последний раздел Revisions после второго круга ревью (RT-3935)
148af9535 fix(rt:agent-kit): подсказка при пределе, слитная форма -R, замена только из Revisions после первого круга ревью (RT-3935)
2b5be9211 fix(rt:agent-kit): запуск плана кончается за 150 с и называет место предела, пишущие подкоманды gh pr (RT-3935)
19f793a5c docs: ход работы RT-3935 — план одобрен, шаги этапов (RT-3935)
daa5a1ca9 docs: план RT-3935 — предел запуска плана 150 с, место предела названо, замена проверки, пишущие подкоманды gh pr (RT-3935)
ef96cb849 docs: решения RT-3935 после первого чтения плана ролями (RT-3935)
7dad0787b docs: разбор задачи RT-3935 — предел прогона плана, замена проверки шага, gh pr для чтения (RT-3935)
e4a508052 Merge remote-tracking branch 'origin/main' into RT-3913-cause-not-symptom
4682502e6 docs: план эпика RT-3913 — отказан только новый номер сценария, уже занятый (RT-3913)
39ee670f9 docs: план эпика RT-3913 — какие строки пересмотра идут ролям, разбор папки в дереве (RT-3913)
5f93817f8 Merge remote-tracking branch 'origin/main' into RT-3913-cause-not-symptom
55c70677b docs: план эпика RT-3913 — мера принципа, механизм причины, правка после одобрения ролям, порядок по цене (RT-3913)
5e9dfa321 docs: план эпика RT-3913 — состав, порядок, точки (RT-3913)
bd1873f7c docs: копия rt-tools ведёт эпик RT-3913 (RT-3913)
```

Written by a hook before the compaction of the context. Everything standing here is checked
against the tree: a handover retells what was written and describes the minute it was put together.
