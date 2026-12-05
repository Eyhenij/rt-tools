# Progress

## Where we stand

Rewritten by every session, not appended to.

- **State:** `этап-идёт`
- **Stage:** 1 of 4 — Диапазон и новые номера
- **Done:** разбор и план; план прочитан тремя ролями и одобрен владельцем 05.12, метка записана
- **Next step:** шаг 1.1 — `scenariosOf` в `flow-decision.mjs`
- **PR:** ещё не открыт

## Steps

The steps of the plan, all of them, with a mark each. Rewritten by every turn that moves the work.

- `[x]` done · `[>]` going on right now · `[ ]` not begun

Exactly one step carries `[>]`. The numbers and the names are copied from the plan and not
reworded: a check matches the two lists, and the turn exit guard counts what is not done yet.

- [>] 1.1 Номера текста с развёрнутыми диапазонами
- [ ] 1.2 Номера после слова «новые:»
- [ ] 2.1 Занятый новый номер отказан
- [ ] 2.2 Занятые номера читаются из заголовков сценариев дерева
- [ ] 2.3 Бюджет новых файлов кода не считает наборы
- [ ] 2.4 Форма бюджета говорит, что набор не считается
- [ ] 2.5 Форма строки Input называет новые номера словом «new:»
- [ ] 3.1 Решение о строках владельца
- [ ] 3.2 `plan-red` переписывает метку по месту прежнего ответа
- [ ] 3.3 Новая проверка заменённого шага запускается на дереве коммита плана
- [ ] 3.4 Хук шагов открывает окно только на замену из строки признака
- [ ] 3.5 Проба таблицы решений заменяет проверку из строки признака
- [ ] 3.6 Тексты отказа ведут к ролям и `plan-red`
- [ ] 4.1 Сценарии в наборах
- [ ] 4.2 Сценарии в спеке домена
- [ ] 4.3 Тексты о замене проверки называют чтение ролями и `plan-red`
- [ ] 4.4 Строка в журнале пакета
- [ ] 4.5 Раскладка несёт новый модуль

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
