# Progress

## Where we stand

- **State:** `договорённость-записана`
- **Stage:** 1 из 3 — Проверки плана и набора
- **Done:** разбор, карточка, ветка, план записан
- **Next step:** роли читают план, затем окно одобрения
- **PR:** not open yet

## Steps

- [>] 1.1 Проверка плана называет число или код выхода в кавычках и каталог в правимой строке следа; набор несёт SC-AK-2564 и SC-AK-2565
- [ ] 1.2 Отправка без ответа роли отказывает кодом ожидания, а с найденным расхождением — прежним кодом; набор несёт SC-AK-2566
- [ ] 1.3 Запуск набора с ожидающим шагом не держит тяжёлый шаг и кончается кодом 102; набор несёт SC-AK-2562
- [ ] 1.4 Повтором не считается значение из одних пробельных знаков; набор несёт SC-AK-2563
- [ ] 2.1 Правило `task-flow-plan` говорит, что число пишется без кавычек; разложено
- [ ] 2.2 Холодная часть `task-flow-plan` говорит, что след называет файлы, а шаблон плана показывает файлы
- [ ] 2.3 Паттерн `code-design-choose` показывает строку превышения строк
- [ ] 2.4 Холодная часть цикла говорит о коде 102, о знаке в «Цена» и «Отменено», об ответе роли после правки хода работы и о `step --done --pr`
- [ ] 3.1 Спеки несут новые сценарии и их привязки, проверка спек чистая

## Decisions along the way

## Sessions

### 10.12

- Разбор и план записаны.

## Handover of the session

Put together by a hook before the compaction of the context (auto).

**Working tree:** /Users/eyhenij/WebstormProjects/rt-tools-2
**Branch:** RT-4128-rules-review-4115

### Where we stand at the minute of the compaction

- **State:** `договорённость-записана`
- **Stage:** 1 из 3 — Проверки плана и набора
- **Next step:** роли читают план, затем окно одобрения
- **PR:** not open yet

The progress in full — `docs/tasks/RT-4128-rules-review-4115/progress.md`; the plan lies next to it.

### Uncommitted

```
?? docs/tasks/RT-4116-step-rules-injected/
?? docs/tasks/RT-4117-day1-release/
```

### Commits over the main branch

```
e33c94211 docs(rt:agent-kit): разбор и план задачи о молчаливых отказах проверок правил (RT-4128)
26de18219 [RT-4115] Вход сессии: измеритель видит весь вход, вход урезан с 56,7 до 7,4 тыс. знаков (#4126)
3ba97d72d docs(rt:agent-kit): состав эпика RT-4054 снова в форме, которую читает движок (RT-4115)
adec73d08 docs(rt:agent-kit): папка задачи разобрана в запись архива (RT-4115)
1f503c07b docs(rt:agent-kit): проверка шага 1.3 держит прежние условия базы, T записан по итоговому входу (RT-4115)
216133ac0 Revert "docs(rt:agent-kit): папка задачи разобрана в запись архива (RT-4115)"
8ddcd48cb docs(rt:agent-kit): папка задачи разобрана в запись архива (RT-4115)
eb4926729 docs(rt:agent-kit): проверки шагов 1.3 и 2.6 не читают прогресс разобранной папки (RT-4115)
dd6655d50 Revert "docs(rt:agent-kit): папка задачи разобрана в запись архива (RT-4115)"
c98d7c342 docs(rt:agent-kit): папка задачи разобрана в запись архива (RT-4115)
… and 16 more
```

Written by a hook before the compaction of the context. Everything standing here is checked
against the tree: a handover retells what was written and describes the minute it was put together.
