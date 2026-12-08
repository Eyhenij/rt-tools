# Progress

## Where we stand

Rewritten by every session, not appended to.

- **State:** `этап-идёт`
- **Stage:** 2 of 5 — вызов решателя одним запуском
- **Done:** владелец одобрил план 08.12 («Одобряю план RT-4000»); этап 1 закрыт: таблица, обход,
  классы вызова, проза и выражения JS в крейте, `rt-kit decide --each` и набор `decide-binary` —
  сверка с живым `decide.mjs` и с коммитом начала `8bb4c210c` без расхождений.
- **Next step:** шаг 2.1 — обычный режим `rt-kit decide`: ввод со входного потока, общие параметры с
  ленивым git, признак окна, форма и код по событию
- **PR:** not open yet

## Steps

- [x] 1.1 Таблица читается без проб и состояний, обход решает как `decide.mjs`
- [x] 1.2 Классы вызова, проверка прозы и выражения JS с заглядыванием
- [x] 1.3 `rt-kit decide --each` и постоянная сверка с живым `decide.mjs`: строки, состояния, классы, запреты дерева
- [x] 1.4 Сверка на коммите начала: решатель, классы и таблица `8bb4c210c` против бинарника, итог записан в ход работы
- [>] 2.1 Подкоманда `decide`: ввод со входного потока, параметры с ленивым git, признак окна, форма и код по событию, проба
- [ ] 2.2 `rt_decide` спрашивает бинарник через `rt_kit_bin` с запомненной пробой; запись, хвост отказа, ночь и окно остаются в оболочке; без бинарника — прежний путь
- [ ] 2.3 Сценарии вызова решателя зелёные, подставные программы не видят node, `jq` и `sed`, проба спрашивается раз на бинарник
- [ ] 3.1 Язык описания, надстройка и сборка: принять, отказать или передать движку, как `buildModel`
- [ ] 3.2 Слова владельца из записи разговора и его остановка
- [ ] 3.3 `rt-kit stop` с передачей движку; `conscience-guard.sh` спрашивает его через `rt_kit_bin`, `RT_FLOW_ENGINE` по-прежнему зовёт заглушку на node; через хук node не запускается
- [ ] 4.1 Шаги плана и хода, отметка одобрения и отпечаток плана
- [ ] 4.2 Решения о правке и о команде оболочки, разрешение блока слияния
- [ ] 4.3 `rt-kit guard` с передачей правки строки состояния и сломанного прогона; `flow-step-guard.sh` спрашивает его через `rt_kit_bin` и проверяет node только там, где он нужен; через хук node не запускается
- [ ] 5.1 Раскладка кладёт в это дерево хуки и бинарник, который отвечает пробам `decide`, `stop` и `guard`; в разложенном дереве решатель и `guard` не запускают node
- [ ] 5.2 Замер дерева: счёт запусков на событиях упал, числа строк bash, edit и stop до и после записаны в ход работы
- [ ] 5.3 Договорённость влита: решатель — поддомен `decide-binary`, `stop` и `guard` — спецификации `turn-guards` и `turn-guards/flow-script/guard`, каждая в пределе 330 строк; строки задач 3 и 10 плана эпика и карточки #4000 и #4008 переносят `verdict` и числа окна в RT-4008

## Decisions along the way

- **`decide_walk` получает классы вызова аргументом, а не зовёт `action_of` сам.** Шаг 1.1 идёт
  раньше шага 1.2, где пишется `action_of`; обход тестируется без классификатора, а `decide_cli`
  передаёт ему `action_of::actions_of`. Строка зависимостей плана «`decide_walk` берёт `action_of`»
  исполняется через `decide_cli`: связей крейта не больше, чем назвал план.

## Sessions

### 2026-12-08

- RT-3999 влита в ветку эпика (`8bb4c210c`, PR #4030) по слову владельца «Влей сам»; ветка RT-4000
  отведена от неё.
- Сверка на коммите начала (шаг 1.4): `RT_DECIDE_AT=8bb4c210c bash projects/agent-kit/tests/decide-binary.test.sh`
  — бинарник против `decide.mjs`, `action-of.mjs`, проверки прозы и таблицы `8bb4c210c`: 1029 строк и
  состояний (699 строк, 330 состояний) — 0 расхождений; классы и ответы на 1020 входах проб таблицы — 0
  расхождений; слова дерева — 18 правок `.md`, 0 расхождений, 17 грязных. Живая сверка на `60ae25dda` —
  те же числа.

## Handover of the session

Put together by a hook before the compaction of the context (auto).

**Working tree:** /Users/eyhenij/WebstormProjects/rt-tools
**Branch:** RT-4000-decide-in-binary

### Where we stand at the minute of the compaction

- **State:** `задача-взята`
- **Stage:** 0 of 5 — план ждёт окна владельца
- **Next step:** окно одобрения плана; после одобрения — `plan-red` и этап 1
- **PR:** not open yet

The progress in full — `docs/tasks/RT-4000-decide-in-binary/progress.md`; the plan lies next to it.

### Uncommitted

```
none
```

### Commits over the main branch

```
8c9d5bf60 docs(rt:agent-kit): шаг 5.2 плана RT-4000 меряет дерево только с разложенным бинарником (RT-4000)
566b879a2 docs(rt:agent-kit): план RT-4000 после второго чтения ролей (RT-4000)
b87700686 docs(rt:agent-kit): план RT-4000 после первого чтения ролей (RT-4000)
336be24b3 docs(rt:agent-kit): разбор, договорённость и план RT-4000 (RT-4000)
8bb4c210c Merge pull request #4030 from Eyhenij/RT-3999-dispatcher-in-binary
2ad1aca19 docs(rt:agent-kit): папка задачи разобрана в запись архива (RT-3999)
0843dc520 docs(rt:agent-kit): передача сессии обновлена (RT-3999)
9ee5f6dd8 fix(rt:agent-kit): слова строки команды ветки ищутся по порядку, не подряд (RT-3999)
18911317b docs(rt:agent-kit): привязка шага Rust к его строке в ci.yml (RT-3999)
e32a0944c docs(rt:agent-kit): checks.json назван в ходе работы (RT-3999)
… and 40 more
```

Written by a hook before the compaction of the context. Everything standing here is checked
against the tree: a handover retells what was written and describes the minute it was put together.
