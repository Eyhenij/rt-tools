# Progress

## Where we stand

Rewritten by every session, not appended to.

- **State:** `этапы-кончились`
- **Stage:** 4 of 4 — все шаги отмечены движком
- **Done:** этапы 1–4: диапазон и новые номера, занятый номер, бюджет без наборов, пересмотр после одобрения, спеки, ловушки, журнал
- **Next step:** первый круг ролей
- **Живая проверка (05.12):** на плане этой задачи строка «Данные» даёт 6 номеров `SC-AK-2187…SC-AK-2192`,
  все шесть после «Новые:»; бюджет новых файлов 1 из строки «Бюджет», строка «Данные» — нет числа;
  `plan-claims` — the claims hold. Метка одобрения: тело коммита со словами пересмотра сняло её (замер
  упал на 5 из 13), после переписи тела замер снова 7 из 13. Наборы: plan-revised 15/15, plan-proof 74/74,
  flow-approval 62/62, flow-step-guard 140/140, decision-table 518/518, plan-claims 49/49,
  flow-design 204/204, flow-decision 144/144. Путь ревью: полный, 453 строки кода.
- **PR:** ещё не открыт

## Steps

The steps of the plan, all of them, with a mark each. Rewritten by every turn that moves the work.

- `[x]` done · `[>]` going on right now · `[ ]` not begun

Exactly one step carries `[>]`. The numbers and the names are copied from the plan and not
reworded: a check matches the two lists, and the turn exit guard counts what is not done yet.

- [x] 1.1 Номера текста с развёрнутыми диапазонами
- [x] 1.2 Номера после слова «новые:»
- [x] 2.1 Занятый новый номер отказан
- [x] 2.2 Занятые номера читаются из заголовков сценариев дерева
- [x] 2.3 Бюджет новых файлов кода не считает наборы
- [x] 2.4 Форма бюджета говорит, что набор не считается
- [x] 2.5 Форма строки Input называет новые номера словом «new:»
- [x] 3.1 Решение о строках владельца
- [x] 3.2 `plan-red` переписывает метку по месту прежнего ответа
- [x] 3.3 Новая проверка заменённого шага запускается на дереве коммита плана
- [x] 3.4 Хук шагов открывает окно только на замену из строки признака
- [x] 3.5 Проба таблицы решений заменяет проверку из строки признака
- [x] 3.6 Тексты отказа ведут к ролям и `plan-red`
- [x] 4.1 Сценарии в наборах
- [x] 4.2 Сценарии в спеке домена
- [x] 4.3 Тексты о замене проверки называют чтение ролями и `plan-red`
- [x] 4.4 Строка в журнале пакета
- [x] 4.5 Раскладка несёт новый модуль

## Decisions along the way

- **Числа бюджета читаются только из строки «Бюджет»** — строка «Данные» этого плана цитирует пример
  «new code files: 0», и замер конца этапов читал его как бюджет. Правка в `flow-decision.mjs:rowOf`,
  случай в наборе `flow-design.test.sh` под SC-AK-2189. Affected stage of the plan: 2.
- **Тело коммита этапа 3 переписано до отправки** — его слова о строках владельца движок прочёл как
  строку пересмотра, и метка одобрения перестала держать. Ловушка записана в `pitfalls/task-flow-plan.md`.
  Affected stage of the plan: 3.

<!-- «Цена» and «Отменено» are written before the set: `npm run task:archive` refuses without them. -->

- **Цена:** три роли, два круга ревью результата; первый круг дал два блокера, оба закрыты. Статьи спеки
  чтения плана не вошли: файла нет в следе, а пересмотр после работы упёрся в предел запуска плана —
  статьи и предел ушли в RT-3947.
- **Отменено:** строка «Файл добавлен» для `plan-read/spec.md` — вместо неё спека возвращена к базе ветки.

## Sessions

### 05.12

- Этапы 1–4 закоммичены, замер — «разбор-кончился», путь ревью полный.
- **Первый круг ревью:** qa — блокер 1, goal-critic — блокер 1, product-strategist — ok.
  - qa 1 (блокер, подтверждён): строка владельца, одобренная окном, снова шла к владельцу на каждом
    следующем пересмотре. Метка теперь хранит строки пересмотра (`revisionLines`), к владельцу идут
    только новые; случай в `plan-revised.test.sh` красный до правки.
  - goal-critic 1 (блокер, подтверждён) и product-strategist 1: строки о наборе и номере сценария —
    вне признака держат, из признака идут к владельцу; два случая в `plan-revised.test.sh`.
  - qa 2 и 3 (подтверждены): шаг «N.M» без слова «шаг» и слово владельца с ’ теперь идут к владельцу.
  - Набор нашёл ещё дефект: замена с ожидаемым результатом неизвестной формы роняла `plan-red`;
    теперь такая замена метку не держит.
  - qa 6: пробел в `design.mjs` поправлен. product-strategist 2: случай «номер из середины диапазона»
    в `flow-design.test.sh`, красный на прежнем чтении.
  - Списаны: qa 4 — шаблон и паттерн учат «;» после новых номеров, запятая ведёт к ссылкам только при
    ином письме; qa 5 — текст ловушки сходится с кодом; qa 7 — бюджеты держатся, `flow-plan.mjs`
    498 из 498; хвост с ’ в `plan-text.mjs:LIFT` — файл вне следа задачи, такая строка идёт к владельцу.
  - Спеки `plan-read/spec.md` нет в следе плана. Пересмотр на готовой работе не прошёл: `plan-run`
    упёрся в предел 150 с, одни наборы строки «Данные» идут 153 с (flow-step-guard — 89 с). Спека
    возвращена к базе ветки, правила задачи стоят сценариями SC-AK-2187…2192; метка снова держит
    отпечаток 51ff823d. Статьи спеки и предел запуска — задача RT-3947 эпика.
  - Второй круг: qa — ok, goal-critic — ok.
  - Наборы после правок: plan-revised 21/21, plan-proof 74/74, flow-approval 62/62, flow-step-guard
    140/140, plan-claims 49/49, flow-design 205/205, flow-decision 144/144.

## Handover of the session

Put together by a hook before the compaction of the context (auto).

**Working tree:** /Users/eyhenij/WebstormProjects/rt-tools
**Branch:** RT-3934-close-engine-defects

### Where we stand at the minute of the compaction

- **State:** `этап-идёт`
- **Stage:** 1 of 4 — Диапазон и новые номера
- **Next step:** шаг 1.1 — `scenariosOf` в `flow-decision.mjs`
- **PR:** ещё не открыт

The progress in full — `docs/tasks/RT-3934-close-engine-defects/progress.md`; the plan lies next to it.

### Uncommitted

```
 M docs/tasks/RT-3934-close-engine-defects/progress.md
 M projects/agent-kit/assets/checks/decision-table.json
 M projects/agent-kit/assets/checks/flow-guard.mjs
 M projects/agent-kit/assets/checks/flow-plan.mjs
 M projects/agent-kit/assets/checks/plan-commands.mjs
 M projects/agent-kit/assets/task-flow/source/records.mjs
 M projects/agent-kit/tests/flow-step-guard-lib.sh
 M projects/agent-kit/tests/flow-step-guard.test.sh
?? projects/agent-kit/assets/checks/plan-revised.mjs
?? projects/agent-kit/tests/plan-revised.test.sh
```

### Commits over the main branch

```
028095dee feat(rt:agent-kit): занятый номер после «новые:» отказан при записи плана; новый набор тестов не новый файл кода в бюджете (RT-3934)
9938693e5 feat(rt:agent-kit): диапазон сценариев в строке «Данные» читается целиком, новые номера — после «новые:» (RT-3934)
f43a12ac7 docs: ход работы RT-3934 — шаги плана, план одобрен (RT-3934)
9b66504f5 docs: план RT-3934 — пересмотр, прочитанный ролями, держит одобрение; диапазон сценариев целиком; занятый номер отказан; набор не новый файл (RT-3934)
3ca27a385 docs: разбор RT-3934 — правка плана после одобрения идёт ролям, диапазон сценариев целиком, занятый номер отказан (RT-3934)
613acefb4 [RT-3935] Запуск плана кончается за 150 с и называет место предела; пишущие подкоманды gh pr (#3945)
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
```

Written by a hook before the compaction of the context. Everything standing here is checked
against the tree: a handover retells what was written and describes the minute it was put together.
