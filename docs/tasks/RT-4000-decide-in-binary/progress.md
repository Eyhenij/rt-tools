# Progress

## Where we stand

Rewritten by every session, not appended to.

- **State:** `этап-идёт`
- **Stage:** 4 of 5 — `guard` в бинарнике
- **Done:** этап 1 — решатель в крейте, сверка с живым `decide.mjs` и с коммитом начала без
  расхождений; этап 2 — `rt_decide` решает одним запуском `rt-kit decide` (0,01 с против 0,06 с на
  node); этап 3 — описание хода работы, слова владельца и `rt-kit stop` в крейте, гард совести
  спрашивает бинарник; 36 сценариев `decide-binary` и 24 `conscience-guard` зелёные.
- **Next step:** шаг 4.1 — шаги плана и хода, отметка одобрения и отпечаток плана. SC-AK-2482 и
  SC-AK-2483 для `guard` придут с этапом 4.
- **PR:** not open yet

## Steps

- [x] 1.1 Таблица читается без проб и состояний, обход решает как `decide.mjs`
- [x] 1.2 Классы вызова, проверка прозы и выражения JS с заглядыванием
- [x] 1.3 `rt-kit decide --each` и постоянная сверка с живым `decide.mjs`: строки, состояния, классы, запреты дерева
- [x] 1.4 Сверка на коммите начала: решатель, классы и таблица `8bb4c210c` против бинарника, итог записан в ход работы
- [x] 2.1 Подкоманда `decide`: ввод со входного потока, параметры с ленивым git, признак окна, форма и код по событию, проба
- [x] 2.2 `rt_decide` спрашивает бинарник через `rt_kit_bin` с запомненной пробой; запись, хвост отказа, ночь и окно остаются в оболочке; без бинарника — прежний путь
- [x] 2.3 Сценарии вызова решателя зелёные, подставные программы не видят node, `jq` и `sed`, проба спрашивается раз на бинарник
- [x] 3.1 Язык описания, надстройка и сборка: принять, отказать или передать движку, как `buildModel`
- [x] 3.2 Слова владельца из записи разговора и его остановка
- [x] 3.3 `rt-kit stop` с передачей движку; `conscience-guard.sh` спрашивает его через `rt_kit_bin`, `RT_FLOW_ENGINE` по-прежнему зовёт заглушку на node; через хук node не запускается
- [x] 4.1 Шаги плана и хода, отметка одобрения и отпечаток плана
- [x] 4.2 Решения о правке и о команде оболочки, разрешение блока слияния
- [x] 4.3 `rt-kit guard` с передачей правки строки состояния и сломанного прогона; `flow-step-guard.sh` спрашивает его через `rt_kit_bin` и проверяет node только там, где он нужен; через хук node не запускается
- [>] 5.1 Раскладка кладёт в это дерево хуки и бинарник, который отвечает пробам `decide`, `stop` и `guard`; в разложенном дереве решатель и `guard` не запускают node
- [ ] 5.2 Замер дерева: счёт запусков на событиях упал, числа строк bash, edit и stop до и после записаны в ход работы
- [ ] 5.3 Договорённость влита: решатель — поддомен `decide-binary`, `stop` и `guard` — спецификации `turn-guards` и `turn-guards/flow-script/guard`, каждая в пределе 330 строк; строки задач 3 и 10 плана эпика и карточки #4000 и #4008 переносят `verdict` и числа окна в RT-4008

## Decisions along the way

- **`decide_walk` получает классы вызова аргументом, а не зовёт `action_of` сам.** Шаг 1.1 идёт
  раньше шага 1.2, где пишется `action_of`; обход тестируется без классификатора, а `decide_cli`
  передаёт ему `action_of::actions_of`. Строка зависимостей плана «`decide_walk` берёт `action_of`»
  исполняется через `decide_cli`: связей крейта не больше, чем назвал план.
- **Форму ответа по событию собирает бинарник (`decide_cli.rs:FORMS`), слова отказа подставляет
  оболочка.** `rt_deny_tail` — чистый `printf`; бинарник ставит U+001F на место слов отказа, оболочка
  кладёт туда их текст, экранированный `rt_json_inner` без `jq`. Так ответ прежний байт в байт, а
  бинарник стартует один раз на решение.
- **Набор `decision-table` через бинарник дважды из пяти дал 5 и 2 расхождения «хук пропустил»,
  следующие три прогона — 0.** Проба той же строки руками отказывает стабильно, бинарник с записью кодов
  возврата пустого ответа не дал ни разу. Вероятная причина — первые запуски свежесобранного бинарника,
  которые macOS проверяет (то же, что повесило набор в RT-3999). Проверяется прогоном набора отправки;
  отказ пустого ответа бинарника пропускает вызов по правилу fail-open договорённости.
- **`flow_model` проверяет выражения `words.nudge` и `expect` на сборку, читая заглядывания как
  группы.** Выражение `nudge` пакета держит заглядывания в середине, которых крейт `regex` не знает;
  сборке модели нужно лишь знать, что выражение компилируется, а ошибкой может быть только тело
  заглядывания. Выражение, которое и так не собирается, передаётся движку на node. Различие с node
  возможно только на выражении, которое JS отвергает, а крейт принимает: такую надстройку отвергнет
  движок при следующем вызове на node.
- **`rt-kit stop` получает путь движка доводом: `rt-kit stop <task-flow-script.mjs>`.** Хук находит
  движок тем же перебором, что сегодня; бинарнику путь нужен для описания рядом с движком и для
  передачи ему. Договорённость называет доводы `stop` внутренним делом хука только у `decide`; ввод
  хука по-прежнему идёт на входной поток, ответ и код — прежние. Договорённость получит эту строку на
  шаге 5.3.
- **Файл добавлен:** `projects/agent-kit/rust/src/action_of_tests.rs` — тесты модуля крейта лежат рядом с ним, как во всём крейте; бюджет строк модуля их не держит.
- **Файл добавлен:** `projects/agent-kit/rust/src/decide_cli_tests.rs` — тесты модуля крейта рядом с ним.
- **Файл добавлен:** `projects/agent-kit/rust/src/decide_table_tests.rs` — тесты модуля крейта рядом с ним.
- **Файл добавлен:** `projects/agent-kit/rust/src/decide_walk_tests.rs` — тесты модуля крейта рядом с ним.
- **Файл добавлен:** `projects/agent-kit/rust/src/js_regex_tests.rs` — тесты модуля крейта рядом с ним.
- **Файл добавлен:** `projects/agent-kit/rust/src/places_tests.rs` — тесты модуля крейта рядом с ним.
- **Файл добавлен:** `projects/agent-kit/rust/src/prose_tests.rs` — тесты модуля крейта рядом с ним.
- **Файл добавлен:** `projects/agent-kit/rust/src/flow_syntax_tests.rs` — тесты модуля крейта рядом с ним.
- **Файл добавлен:** `projects/agent-kit/rust/src/flow_override_tests.rs` — тесты модуля крейта рядом с ним.
- **Файл добавлен:** `projects/agent-kit/rust/src/flow_model_tests.rs` — тесты модуля крейта рядом с ним.
- **Файл добавлен:** `projects/agent-kit/rust/src/owner_words_tests.rs` — тесты модуля крейта рядом с ним.
- **Файл добавлен:** `projects/agent-kit/rust/src/owner_stop_tests.rs` — тесты модуля крейта рядом с ним.
- **Файл добавлен:** `projects/agent-kit/rust/src/flow_cli_tests.rs` — тесты модуля крейта рядом с ним, этап 3.
- **Файл добавлен:** `projects/agent-kit/rust/src/guard_run_tests.rs` — тесты модуля крейта рядом с ним, этап 4.
- **Файл добавлен:** `projects/agent-kit/rust/src/guard_rules_tests.rs` — тесты модуля крейта рядом с ним, этап 4.
- **Файл добавлен:** `projects/agent-kit/rust/src/shell_words_tests.rs` — тесты модуля крейта рядом с ним, этап 4.
- **Файл добавлен:** `projects/agent-kit/rust/src/guard_shell_tests.rs` — тесты модуля крейта рядом с ним, этап 4.
- **Файл добавлен:** `projects/agent-kit/rust/src/plan_steps_tests.rs` — тесты модуля крейта рядом с ним, этап 4.
- **Файл добавлен:** `projects/agent-kit/rust/src/approval_tests.rs` — тесты модуля крейта рядом с ним, этап 4.
- **Файл добавлен:** `projects/agent-kit/rust/src/sha256_tests.rs` — тесты модуля крейта рядом с ним, этап 4.
- **Файл добавлен:** `projects/agent-kit/rust/src/merge_block_tests.rs` — тесты модуля крейта рядом с ним, этап 4.

## Sessions

### 2026-12-08

- RT-3999 влита в ветку эпика (`8bb4c210c`, PR #4030) по слову владельца «Влей сам»; ветка RT-4000
  отведена от неё.
- Сверка на коммите начала (шаг 1.4): `RT_DECIDE_AT=8bb4c210c bash projects/agent-kit/tests/decide-binary.test.sh`
  — бинарник против `decide.mjs`, `action-of.mjs`, проверки прозы и таблицы `8bb4c210c`: 1029 строк и
  состояний (699 строк, 330 состояний) — 0 расхождений; классы и ответы на 1020 входах проб таблицы — 0
  расхождений; слова дерева — 18 правок `.md`, 0 расхождений, 17 грязных. Живая сверка на `60ae25dda` —
  те же числа.
- Сверка остановки (шаг 3.2): `RT_STOP_PARITY=<dir> cargo test --release -- owner_stop::tests::parity --include-ignored`
  против `wordsOf` источника `owner` и `stopStands` меры `owner` на node: слова владельца из 32 записей
  разговоров этой машины — 1466 слов, 0 расхождений; сигнал остановки на 765 сообщениях, каждое
  отдельно, после «стоп» и ответом меню — 0 расхождений. Файлы сверки пишет `make.mjs` в рабочей папке
  сессии, в историю они не идут: записи разговоров владельца личные.

## Handover of the session

Put together by a hook before the compaction of the context (auto).

**Working tree:** /Users/eyhenij/WebstormProjects/rt-tools
**Branch:** RT-4000-decide-in-binary

### Where we stand at the minute of the compaction

- **State:** `этап-идёт`
- **Stage:** 4 of 5 — `guard` в бинарнике
- **Next step:** шаг 4.1 — шаги плана и хода, отметка одобрения и отпечаток плана. SC-AK-2482 и
- **PR:** not open yet

The progress in full — `docs/tasks/RT-4000-decide-in-binary/progress.md`; the plan lies next to it.

### Uncommitted

```
 M js_regex.rs
 M main.rs
?? guard_rules.rs
?? guard_rules_tests.rs
?? guard_shell.rs
?? guard_shell_tests.rs
?? merge_block.rs
?? merge_block_tests.rs
?? shell_words.rs
?? shell_words_tests.rs
```

### Commits over the main branch

```
a63fcb94d feat(rt:agent-kit): шаги плана, отметка одобрения и отпечаток в крейте (RT-4000)
c18d7c075 feat(rt:agent-kit): rt-kit stop и гард совести на бинарнике (RT-4000)
dd85012a1 feat(rt:agent-kit): слова владельца и его остановка в крейте (RT-4000)
382f87b84 docs(rt:agent-kit): файлы тестов крейта в ходе работы (RT-4000)
ee25e248b feat(rt:agent-kit): язык описания хода работы и сборка модели в крейте (RT-4000)
5ddd1d3e1 test(rt:agent-kit): сценарии вызова решателя через бинарник (RT-4000)
90f80cf31 feat(rt:agent-kit): rt_decide спрашивает бинарник (RT-4000)
eb40f5dac feat(rt:agent-kit): обычный режим rt-kit decide (RT-4000)
22132a4ea test(rt:agent-kit): сверка решателя на коммите начала (RT-4000)
60ae25dda feat(rt:agent-kit): rt-kit decide --each и сверка с живым decide.mjs (RT-4000)
… and 53 more
```

Written by a hook before the compaction of the context. Everything standing here is checked
against the tree: a handover retells what was written and describes the minute it was put together.
