# Ход работы

## Где мы

- **State:** `этапы-кончились`
- **Stage:** 3 of 3 — Замер вывода ролей в дереве
- **Done:** три этапа — сценарий SC-AK-2460 в спеке и наборе, рамка в 10 ролях пакета и в `shame`,
  раскладка сходится, набор ролей 25 ok; `tools/role-output.mjs` 120 строк, набор 9 ok, точка A
  повторена точно
- **Next step:** набор перед пушем, тело PR, разбор папки и PR в ветку эпика; два круга ревью
  закрыты, правки второго — коммитом круга
- **PR:** not open yet

## Steps

- [x] 1.1 Утверждение о рамке и сценарий SC-AK-2460 в спеке ролей
- [x] 1.2 Четыре проверки SC-AK-2460 в наборе ролей
- [x] 2.1 Раздел рамки в десяти ролях пакета
- [x] 2.2 Раздел рамки в своей роли дерева shame
- [x] 2.3 Раскладка ролей в дерево
- [x] 2.4 Набор ролей зелёный
- [x] 3.1 Набор замера вывода ролей
- [x] 3.2 Скрипт замера вывода ролей
- [x] 3.3 Замер точки A скриптом

## Decisions along the way

- **Вывод шага 3.3 записывается сюда в тот же день, 08.12** — журналы начала окна (10.11) Claude Code
  может удалить около 10.12; повторный прогон шага после чистки дал бы красный без правки кода, и
  «после» сравнивается с записанным выводом, а не с новым прогоном. Находки `goal-critic` и
  `qa-engineer` при чтении плана v4. Affected stage of the plan: 3.
- **«После» сравнивается по строкам ролей отдельно по модели, а не по строке `all`** — строка `all`
  точки A смешивает три модели (`claude-opus-5-5`, `claude-sonnet-5-5`, `claude-fable-5-2`). Находка
  `qa-engineer`. Affected stage of the plan: 3.
- **Строка `all` скрипта — ровно `all\t<вызовы>\t<медиана токенов>\t<медиана символов>`**, средние —
  в строках ролей; шапка скрипта и набор держат этот вид. Находка `product-strategist`. Affected stage
  of the plan: 3.
- **`--match` по умолчанию привязан к началу имени каталога копии** — подстрока `rt-tools` захватила
  бы и пробные каталоги scratchpad (`-private-tmp-…-rt-tools-…`). Находка `qa-engineer`. Affected stage
  of the plan: 3.
- **Файлы, которые след плана назвал папкой, по одному пути** — след назвал папки
  `projects/agent-kit/assets/agents/` и `docs/specs/agent-kit/roles/`, а проверка дрейфа сверяет
  точные пути; разложенные копии `.claude/agents/*` она находит по ресурсу пакета. `CLAUDE.md` — строка
  команды замера в списке команд, след плана её не назвал. Affected stage of the plan: 1, 2, 3.
- **Файл добавлен:** `projects/agent-kit/assets/agents/goal-critic.md` — раздел рамки, шаг 2.1; след назвал папку
- **Файл добавлен:** `projects/agent-kit/assets/agents/product-strategist.md` — раздел рамки, шаг 2.1; след назвал папку
- **Файл добавлен:** `projects/agent-kit/assets/agents/skill-curator.md` — раздел рамки, шаг 2.1; след назвал папку
- **Файл добавлен:** `projects/agent-kit/assets/agents/spec-critic.md` — раздел рамки, шаг 2.1; след назвал папку
- **Файл добавлен:** `projects/agent-kit/assets/agents/rules-reviewer.md` — раздел рамки, шаг 2.1; след назвал папку
- **Файл добавлен:** `projects/agent-kit/assets/agents/project-manager.md` — раздел рамки, шаг 2.1; след назвал папку
- **Файл добавлен:** `projects/agent-kit/assets/agents/business-analyst.md` — раздел рамки, шаг 2.1; след назвал папку
- **Файл добавлен:** `projects/agent-kit/assets/agents/conscience.md` — раздел рамки, шаг 2.1; след назвал папку
- **Файл добавлен:** `projects/agent-kit/assets/agents/strict-teacher.md` — раздел рамки, шаг 2.1; след назвал папку
- **Файл добавлен:** `docs/specs/agent-kit/roles/spec.md` — утверждение о рамке, шаг 1.1; след назвал папку
- **Файл добавлен:** `docs/specs/agent-kit/roles/scenarios.md` — сценарий SC-AK-2460, шаг 1.1; след назвал папку
- **Файл добавлен:** `docs/specs/agent-kit/roles/implementation.md` — привязка утверждения, шаг 1.1; след назвал папку
- **Файл добавлен:** `CLAUDE.md` — команда замера в списке команд, тексты дерева в лад с работой
- **`tools/tests/role-output.test.sh` — отказ от номера SC-AK-2460** — номер принадлежит рамке ролей в
  наборе пакета `roles-kind.test.sh`; набор дерева проверяет скрипт замера, а наборы `tools/tests`
  идут без номеров сценариев, как строка «Данные» плана и говорит («номера нет»). Проверка решения
  отнесла номер к обоим наборам одной строки. Affected stage of the plan: 3.
- **Ответ роли меряется как JSON-вход вызова отчёта, как в точке A** — первая версия скрипта брала
  голый текст сообщения и дала 5 644 символа против 5 708: шаг 3.3 был красным. Сравнимость «до» и
  «после» важнее чистоты счёта, способ разового скрипта оставлен. Affected stage of the plan: 3.
- **Точка A, вывод шага 3.3 от 08.12** — `node tools/role-output.mjs --roles
  qa-engineer,goal-critic,product-strategist --since 2026-11-10 --until 2026-12-08`; вызовы, медиана
  токенов вывода, медиана символов ответа:

  | Роль | Модель | Вызовов | Токены | Символы |
  | --- | --- | --- | --- | --- |
  | goal-critic | claude-opus-5-5 | 113 | 5 264 | 4 597 |
  | goal-critic | claude-sonnet-5-5 | 42 | 6 765 | 5 168 |
  | goal-critic | без модели в meta | 253 | 9 528 | 6 374 |
  | product-strategist | claude-opus-5-5 | 117 | 4 328 | 4 492 |
  | product-strategist | claude-sonnet-5-5 | 38 | 6 986 | 5 418 |
  | product-strategist | без модели в meta | 221 | 13 237 | 7 495 |
  | qa-engineer | claude-opus-5-5 | 133 | 3 081 | 3 349 |
  | qa-engineer | claude-sonnet-5-5 | 16 | 9 415 | 5 761 |
  | qa-engineer | без модели в meta | 72 | 25 669 | 7 840 |
  | все три | — | 1 009 | 8 480 | 5 708 |

  Строки `opus` (по 2 вызова) опущены. «После» сравнивается со строками `claude-opus-5-5`: в старых
  `.meta.json` поля `model` нет, их строки «без модели» — смесь моделей. Порог живой проверки этой
  задачи — символы `claude-opus-5-5`: `qa-engineer` 3 349, `goal-critic` 4 597, `product-strategist`
  4 492.
- **Модель вызова берётся из журнала (`message.model`), а не из `.meta.json`; таблица точки A выше
  заменена этой** — в старых `.meta.json` поля нет, 546 вызовов попали в «без модели». Находка
  `qa-engineer` первого круга. Тот же прогон, строка `all` не изменилась (1 009 · 8 480 · 5 708):

  | Роль | Модель | Вызовов | Токены | Символы |
  | --- | --- | --- | --- | --- |
  | goal-critic | claude-opus-5-5 | 336 | 8 083 | 5 955 |
  | goal-critic | claude-sonnet-5-5 | 56 | 6 281 | 4 945 |
  | goal-critic | claude-fable-5-2 | 18 | 12 801 | 8 403 |
  | product-strategist | claude-opus-5-5 | 307 | 10 395 | 6 175 |
  | product-strategist | claude-sonnet-5-5 | 49 | 5 730 | 5 090 |
  | product-strategist | claude-fable-5-2 | 22 | 16 881 | 9 201 |
  | qa-engineer | claude-opus-5-5 | 188 | 6 909 | 4 676 |
  | qa-engineer | claude-sonnet-5-5 | 27 | 7 916 | 5 532 |
  | qa-engineer | claude-fable-5-2 | 6 | 28 820 | 10 073 |

  «После» сравнивается со строками `claude-opus-5-5`: `qa-engineer` 4 676 символов, `goal-critic`
  5 955, `product-strategist` 6 175; строка `all` — только проверка повторяемости замера.
- **Живая проверка: рамка доходит до нового запуска роли, экземпляры ревью этой задачи её не несут** —
  три экземпляра запущены 00:28–00:41 UTC, до коммита рамки 4fde60599 (01:05 UTC), а в разложенных
  `.claude/agents/*.md` раздел стоит в 11 ролях (`.prefix.json` хранит только хэши, текста описания
  в нём нет — по нему не судится). Их ответы первого круга (`--since 2026-12-08T01:14Z`: 4 вызова, медианы 9 776 токенов и
  5 730 символов) — ещё «до». Второй запуск роли на ветке запрещён `role-once-guard.sh` по слову
  владельца; «после» — первые запуски трёх ролей в следующей задаче эпика, командой
  `node tools/role-output.mjs --roles qa-engineer,goal-critic,product-strategist --since 2026-12-08T01:05Z`.
- **`--since`/`--until` принимают момент `YYYY-MM-DDTHH:MMZ`, несуществующий день отказан, `--match`
  по умолчанию режет путь копии на `/.claude/worktrees/`, пустой отбор проектов отказан** — находки
  `qa-engineer`, `goal-critic` и `product-strategist` первого круга. Affected stage of the plan: 3.
- `tools/role-output.mjs` 120 → 131 строк, превышение: модель из журнала, момент времени, отказ на
  несуществующий день и на пустой отбор проектов, путь копии из worktree — находки первого круга;
  три строки — перенос prettier, находка `qa-engineer` второго круга
- **Проверка шага 3.2 заменена:** `bash tools/tests/role-output.test.sh` → `role output: 14 ok, 0 failures`
- **Рамка сохраняет форму ответа, которую требует формат роли** — готовый текст `skill-curator`,
  вопросы `strict-teacher`, задачи `project-manager`; рамка связывает только находки среди них.
  Фраза — во всех 11 ролях, в спеке и в сценарии SC-AK-2460; четвёртая проверка набора ролей ищет
  её. Находка `qa-engineer` первого круга. Affected stage of the plan: 1, 2.
- **Файл добавлен:** `docs/plans/session-cost-findings.md` — находки ревью правил RT-4017, по правилу
  едут ветвью следующей задачи; в ветке эпика файла нет
- **Первая строка `conscience` живьём не проверена** — роль запускается охраной совести на каждом ходе,
  её первая строка читается охраной каждый ход; неверная строка дала бы отказ, которого нет. Находка
  `goal-critic` первого круга, списана.
- **Списание выше отменено, `conscience` запущена один раз** — `.claude/hooks/conscience-guard.sh:25`:
  ответ не по форме охрана пропускает (FAIL-OPEN), отсутствие отказа ничего не доказывает, а запусков
  `conscience` в журналах копии нет. Находка `goal-critic` второго круга. Запуск после раскладки
  рамки с фразой о других формах, по записи этого хода: ответ — одна строка `СОВЕСТЬ: чисто`, первая
  строка по форме роли (`.claude/agents/conscience.md:48`), рамка её не сдвинула.
- **Цена:** план — четыре версии и одиннадцать чтений ролей до одобрения; два круга ревью, второй —
  по риску; скрипт замера 131 строка против бюджета 120; один лишний запуск роли `conscience` для
  живой проверки её первой строки.
- **Отменено:** база «после» — четырёхнедельные строки `claude-opus-5-5` точки A (заменена последней
  неделей перед рамкой); списание проверки первой строки `conscience` первого круга (заменено
  запуском); запись ответов первого круга как замера «до» (рамка дошла до них сообщением).
- **База «после» — строки `claude-opus-5-5` последней недели перед рамкой, 01.12 00:00Z – 08.12
  01:05Z, а не четыре недели точки A** — внутри одной модели вывод падал неделя к неделе ещё до рамки
  (`goal-critic` токены 10 040 → 5 264, `qa-engineer` 32 302 → 3 081 между первой и последней
  неделей окна): четырёхнедельная медиана показала бы падение без всякого действия рамки. Точка A и
  строка `all` остаются сверкой повторяемости замера. Находка `product-strategist` второго круга.
  `node tools/role-output.mjs --roles qa-engineer,goal-critic,product-strategist --since 2026-12-01
  --until 2026-12-08T01:05Z`, строки `claude-opus-5-5`:

  | Роль | Вызовов | Токены | Символы |
  | --- | --- | --- | --- |
  | goal-critic | 122 | 5 196 | 4 659 |
  | product-strategist | 125 | 4 328 | 4 635 |
  | qa-engineer | 139 | 3 504 | 3 514 |

- **Живая проверка уточнена: в кругах ревью этой задачи рамка дошла до ролей сообщением, и ответы не
  короче базы** — запрос первого круга нёс текст рамки («answer this round by it»). `--since
  2026-12-08T01:14Z`, оба круга, `claude-opus-5-5`: `goal-critic` 3 вызова, 4 809 символов;
  `product-strategist` 2 вызова, 6 054; `qa-engineer` 2 вызова, 5 834 — все выше базы. Находка
  `product-strategist` и `qa-engineer` второго круга, списана: ответы кругов — разбор правок с
  таблицей точек и проверкой прошлых находок, которые владелец оставил словами «Оставить как есть»;
  рамка в сообщении — не рамка в описании роли; 7 вызовов — дымок. Доказательство — окно в 10 задач
  после слияния из плана эпика по той же базе.

## Sessions

### 08.12

- Разбор: три ответа владельца; план — четыре версии, чтения ролей: `goal-critic` пять,
  `product-strategist` три, `qa-engineer` два; одобрен «Одобряю план RT-4021».

## Handover of the session

Put together by a hook before the compaction of the context (auto).

**Working tree:** /Users/eyhenij/WebstormProjects/rt-tools-2
**Branch:** RT-4021-review-roles-frame

### Where we stand at the minute of the compaction

- **State:** `этапы-кончились`
- **Stage:** 3 of 3 — Замер вывода ролей в дереве
- **Next step:** закрытие этапов, живая проверка и первый круг ревью
- **PR:** not open yet

The progress in full — `docs/tasks/RT-4021-review-roles-frame/progress.md`; the plan lies next to it.

### Uncommitted

```
 M tools/role-output.mjs
?? docs/plans/check-evasion-blocked.md
?? docs/tasks/RT-3981-weaker-step-check-refused/
?? docs/tasks/RT-3982-owner-notice-on-evasion/
?? docs/tasks/RT-3983-check-bypass-refused/
?? docs/tasks/RT-3984-stop-refusal-one-question/
?? docs/tasks/RT-3985-owner-order-not-delegated/
```

### Commits over the main branch

```
496bb8d1e docs(rt:agent-kit): ход работы RT-4021 — файлы следа по одному пути
6a2334150 docs(rt:agent-kit): ход работы RT-4021 — этапы кончились, отказ от номера в наборе дерева
60ce42589 feat(rt:agent-kit): замер вывода ролей на вызов в дереве (RT-4021)
4fde60599 feat(rt:agent-kit): роли, отдающие находки, несут одну рамку находок (RT-4021)
4ae31bd15 docs(rt:agent-kit): ход работы RT-4021 — план одобрен, шаги трёх этапов
c65955e16 docs(rt:agent-kit): план RT-4021 v4 — замер копий дерева в закрытом окне
e2bc07144 docs(rt:agent-kit): разбор RT-4021 после чтения плана v3
23fe6b3c7 docs(rt:agent-kit): план RT-4021 v3 — замер вывода ролей в дереве
853724c99 docs(rt:agent-kit): план RT-4021 v2 — ограничители владельца и поле выпуска
f16623270 docs(rt:agent-kit): разбор и план RT-4021 — рамка находок в ролях
… and 3 more
```

Written by a hook before the compaction of the context. Everything standing here is checked
against the tree: a handover retells what was written and describes the minute it was put together.
