# RT-4181 — Разбор отказов трёх источников и их печать по веткам и местным суткам

Задача RT-4181 эпика RT-4178, запись от 2026-12-12. Прежний адрес: `docs/tasks/RT-4181-refusal-analysis/`.

## The owner request

> Отложи, делай основную работу эпика

The epic RT-4152 (day 2) was merged into `main` on 12.12 by PR #4170 and its card is closed. The
next epic is day 3 of the series. The owner's answer in the menu on 12.12, to «Брать его в дерево
rt-tools-2?»: «Объявляй день 3 (Recommended)». The other option was «День 3 вместе с RT-4175».
The chosen option said: declare the day 3 epic with its card and all its tasks, assign it to the
copy rt-tools-2, take the first task, which analyses what the agent did before each refusal on the
day 2 base; RT-4175 stays postponed in the queue.

## Questions and answers

**Which three sources the day means**
Question closed by assumption, from the base numbers: «стоп-вызовы» is the source `stop` (440,
16.92 per branch: `turn-exit-guard` 172, `dispatch-broken` 165, `turn-judge` 57, the rest 46);
«дрейф плана» is the plan and step guards (217, 8.35 per branch: `flow-step-guard` 107, `task-flow`
54, `grill-gate` 32, `plan-drift-stop` 13, `plan-ask-guard` 11); «вход из передачи» is the rules gate
`skill-gate` (337, 12.96 per branch), which refuses an edit before the rules of the step are loaded at
the start of a session or after a handover. Together 994 of 1322, 38.2 per branch.

**Does the work change the application's behaviour**
Question closed by assumption: no product behaviour; the hooks, checks and rules of the package change.

**Does it need an edit of a law or a rule**
Question closed by assumption: rules and patterns yes, by what the analysis explains; laws no.

**What is not part of it**
Question closed by assumption: no hook is removed to lower the count (a removed hook does not lower
it by the series definition); no Rust port; RT-4175 stays apart.

**What will show it is closed**
Question closed by assumption: the series report on at least three branches of the full course after
the day 3 release prints the three sources at no more than half of the base, 19.1 per branch or less.
Fewer than three branches — the report says «данных мало», and the sign moves into the day 4 epic
as its first task, as day 2 did.

**Is there a sample**
Question closed by assumption: the day 2 epic `docs/plans/series-report.md` for the shape of the plan
and the release task; `tools/refusal-read.mjs` for reading the refusals.

## Решения разбора

- **Six tasks in order:** the analysis of what the agent did before each refusal of the three sources;
  the end-of-turn refusals; the plan and step guards; the rules gate at entry; the three findings of
  RT-4117; the release of the package of day 3. The fixes follow the analysis and change only what it
  explains. Rejected: fixing before the analysis — the series plan forbids it.
- **`dispatch-broken` is analysed first inside the end-of-turn task** — it is a failure of the hook
  dispatcher, not an action of the agent, 6.35 per branch.

## What is left unclear

- Whether the release goes the same day depends on the size of the fixes the analysis names; the plan
  window shows it.

## Решения по ходу

- **Веха G 7,8:** 2026-12-12, окно плана RT-4181 «Одобряю план RT-4181» — план называл отдельной
  точкой число до 204 отказа, 15,69 на ветку, и сдвиг вехи G эпика с 7,4 на 7,8. Этап плана: 3.
- **Цели задач 2–4:** 2026-12-12, окно целей по разбору «5,2 / 1,5 / 1,0 (Recommended)» — RT-4183
  до 5,2 на ветку, RT-4184 до 1,5, RT-4182 до 1,0, сумма 7,7 под вехой G 7,8. Порог дрейфа плана
  4,85 выше прежней цели 4,8. План эпика берёт новые цели на этапе 3. Этап плана: 2.

- **Заготовка разбора не называет эпик меткой `**Эпик:**`** — движок ищет план эпика по этой метке
  среди файлов `docs/plans/` и брал первым файл разбора, где нет ветки и таблицы задач: шаг
  «эпик заведён» не засчитывался. Заголовок переписан в ветке задачи. Этап плана: 0.
- **Тексты превышения срока и требования начала набор берёт у самих хуков** — третье чтение
  qa-engineer: буквальные тексты в SC-AK-2746 остались бы зелёными после смены слов хука, а отказы
  в журналах снова стали бы `unnamed`. Набор зовёт `rt_limit_refused` из `time-limit.sh` в обеих
  формах и берёт первую строку текста `skill-gate-start.sh`, как SC-AK-2720 берёт слова у
  `stepLine`. Этап плана: 1.
- **План эпика переписывается целиком, а не по проверкам 3.4–3.5** — третье чтение qa-engineer:
  числа проверок в ячейке таблицы (`flow-step-guard` 52, `plan-ask-guard` 19) и 9,77 проверки не
  ловят; они правятся вместе с остальными. Этап плана: 3.
- **Числа разбора задачи заменены числами плана эпика** — разбор писался до плана эпика по базе
  дня 2 (38,2 на ветку, `dispatch-broken` в стоп-вызовах, цель 19,1). Одобренный план эпика взял
  закреплённое окно 10–11.12 на 13 ветках и вынес сбой диспетчера 20.11 из эпика; план задачи
  уточняет число до до 204, 15,69 на ветку, и веху G до 7,8. Этап плана: 0.
- **Таблица порогов называет ровно семь проверок трёх источников** — `grill-gate` с нулём отказов и
  опечатка в имени в неё не входят. «Без новых ключей» в «Границах» значит формат строки печати по
  веткам. Этап плана: 2.
- **Минимум веток для измерения вехи G остаётся три:** 2026-12-12, окно после первого круга ревью
  «Оставить три ветки» — product-strategist предлагал 8 веток: в окне до от 6 до 35 отказов на
  ветку. Владелец принимает шум малой выборки, план эпика не меняется.
- **Цена:** сверх плана — второй круг ревью из-за несуществующей даты, которую принимала команда;
  пересборка контекстов отказов до пяти вызовов перед каждым; два отказа стилевого фильтра на тексте
  разбора; набор `task-folder-workcopy-hooks` ждал сборки пакета; снятие трёх записей архива с
  истёкшим сроком повторило набор перед отправкой.
- **Отменено:** цель RT-4183 «не больше 4,8 на ветку» плана эпика — словом владельца она 5,2; веха G
  7,4 плана эпика — словом владельца она 7,8; числа разбора задачи по базе дня 2 — их заменили числа
  окна до.

## Где мы стоим

- **State:** `этапы-кончились`
- **Stage:** 3 из 3 — тексты и установка
- **Done:** этапы 1–3 — команда печатает 137/40/27 и 15,69 на ветку; разбор называет классы семи проверок и пороги; цели 5,2/1,5/1,0 по слову владельца; описание строки отказа, план эпика и план серии на новых числах
- **Next step:** живая проверка и путь ревью по диффу, затем первый круг ревью теми же ролями
- **PR:** ещё не открыт

## Первый круг ревью

Живая проверка до круга: печать `--sources` на журналах — 137/40/27, вне трёх источников 52, 15,69
на ветку; наборы пакета, которых касается ветка, 156 зелёных и один красный —
`task-folder-workcopy-hooks` SC-AK-2145 ждёт собранного `dist/agent-kit`, сборки не было. После
`nx build @rt-tools/agent-kit` предусловие стоит, набор идёт в наборе перед отправкой.

Исправлено:
- **Несуществующая дата принималась** (qa-engineer, important) — `dayOf` сверяет прочитанный день с
  названным; `2026-02-30` и `2026-04-31` в SC-AK-2745.
- **Ключ на месте значения и повтор ключа окна** (qa-engineer, nit) — значение, начинающееся с
  `--`, не берётся, повтор `--branches`, `--since`, `--until` отказан; в SC-AK-2745.
- **`SERIES_SOURCES` и `sourceOf` вывезены без читателя** (qa-engineer, nit) — стали закрытыми.
- **Текст движка ночи без случая** (qa-engineer, nit) — SC-AK-2746 берёт его у `rt_night_refused`.
- **Строка вызова в договоре без новых ключей, длинные строки плана эпика** (qa-engineer, nit) — правлены.
- **Граница окна вехи G** (product-strategist, low) — план эпика называет `--since <день выпуска>
  --until <день выпуска + 6>` и перенос списка веток.
- **Текст правила проверки плана в разборе** (goal-critic, minor) — словами «без защиты от сбоя».

Списано:
- **Точки в ячейке «что делал»** (goal-critic и qa-engineer, nit) — делят строку таблицы на
  предложения: стилевой фильтр отказывает предложению длиннее 40 слов, а проверки шагов 2.2–2.4
  читают ячейки и точки не трогают.
- **Минимум веток для измерения вехи** (product-strategist, medium) — решение владельца выше.

## Второй круг ревью

Нужен по `review-path.mjs --round-two --serious 1`. Три роли прочли коммит исправлений 1d141aede:
находок нет, `REVIEW 1d141aede ok` от всех трёх. qa-engineer прочёл дифф командой `plan-diff-read`:
`PLAN-DIFF 7dc927ec… bdcb4990… match`, причина снята. Набор перед отправкой зелёный.

## Сессии

### 2026-12-12

- Главная слита в ветку эпика (f30a6419d), набор перед отправкой зелёный, ветка эпика отправлена.
- Ветка задачи взята от ветки эпика, папка восстановлена, карточки 4178 и 4181 переведены в работу.
- Разбор отказов окна до записан: классы семи проверок, пороги на ветку, контекст — пять вызовов перед каждым отказом.

## Цитаты из разбора и хода работы

- The series plan `docs/plans/step-engine.md`, row 3: «три главных источника отказов — стоп-вызовы,
  дрейф плана, вход из передачи: сначала разбор, что агент делал перед каждым отказом, потом правка
  того, что разбор объяснил». The same plan: the day 3 epic names the refusals of the three sources
  per branch from the day 2 base and a goal. By the owner's word of 10.12 day 3 also takes three
  findings of the rules review RT-4117: reading five lines of a rule counts as loading it; a plan
  refusal names a foreign call; the take-apart of a task folder does not remind that the goal role
  reads the PR body first.

## Одобрение плана

«Одобряю план RT-4181»

## Чем подтверждено

- Путь полный: `node tools/review-path.mjs` — «путь: полный», «строк кода 209, предел 150» (его счёт: код без признаков пути, без текстов и копий), файлы защит правил.
- Первый круг: qa-engineer — 1 important (несуществующая дата принималась) и 4 nit; product-strategist — 2 находки (минимум веток вехи, граница окна); goal-critic — 2 minor. Исправлено одним коммитом 1d141aede; точки в ячейках разбора списаны с причиной; минимум веток — словом владельца «Оставить три ветки».
- Второй круг: `node tools/review-path.mjs --round-two --serious 1` — «второй круг: нужен — серьёзных находок первого круга 1». Три роли — `REVIEW 1d141aede ok`; qa-engineer — `PLAN-DIFF … match`, причина снята.
- Наборы: `refusal-line` 56 ok, `record-count` 38 ok, `series-report` 42 ok; `agent-kit:check` код 0; набор перед отправкой зелёный.
- Все 16 шагов плана измерены командой `step`: «совпало».

## Оставшийся шаг

- Задачи RT-4183, RT-4184, RT-4182 правят классы «снимает» разбора до целей 5,2 / 1,5 / 1,0 на ветку.
- Веха G меряется после выпуска дня 3 (RT-4186) командой `--sources` по веткам `series:report` за 7 суток.
- Слияние в ветку эпика — по слову владельца.
