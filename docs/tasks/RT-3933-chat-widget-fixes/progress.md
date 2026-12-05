# Progress

## Where we stand

- **State:** `этап-идёт`
- **Stage:** 3 of 4 — Витрина
- **Done:** план и макет одобрены; этап кода закрыт; витрина совпала с макетом: 512 чисел из 512
- **Next step:** 3.5 одобрение витрины после снимков затронутых историй
- **PR:** not open yet

## Steps

- [x] 1.1 Получить одобрение макета кита
- [x] 2.1 Добавить заглушке вид ошибки
- [x] 2.2 Поправить виджет: слот проверки, сбой первого письма, заглушка ошибки, окно во весь экран уже 1080, колонка 560, подписи
- [x] 2.3 Поставить пустую ленту и ошибку `rt-chat` на заглушку кита
- [x] 2.4 Поставить ошибку списка разговоров на вид ошибки
- [x] 2.5 Добавить рабочему столу вход фона и плоские карточки уже 768
- [x] 2.6 Поставить точку непрочитанного у кнопки меню рейки
- [x] 2.7 Поставить точку непрочитанного у кнопки меню шапки
- [x] 2.8 Пройти линтер и типы кита
- [x] 2.9 Переписать порог веса кита
- [x] 3.1 Показать новые состояния в витрине на 1440, 768 и 375: виджет, чат, список, заглушка, рабочий стол, шапка
- [x] 3.2 Повторить тексты брифа в подписях и историях
- [x] 3.3 Завести свойство колонки 560 в стилях виджета
- [x] 3.4 Снять числа витрины всего блока и сравнить с макетом
- [>] 3.5 Получить одобрение витрины
- [ ] 4.1 Записать новые входы и состояния в описание виджета и его сценарии
- [ ] 4.2 Записать вид ошибки заглушки, фон рабочего стола и точку меню в описания компонентов
- [ ] 4.3 Сверить описания с кодом

## Decisions along the way

- **Первый круг ревью: исправлено.**
  - Русские подписи потребителей. В словари админки и страницы разговоров добавлены новые ключи
    списка и чата. У админки `uiRetryLoad` — «Повторить», как прежде: её e2e ждёт эту надпись.
  - Описание пустой ленты стоит только при поле ответа (`canReply`). У операторских панелей своё
    описание.
  - Имя бургера для читалки экрана: «Navigation menu, Unread», точка скрыта от читалки.
  - Свой несостоявшийся ответ показан в истории мессенджера.
  - Сбой первого письма показан на 1440, 768 и 375 с заполненными полями.
- **Второй круг ревью: исправлений нет.** Три роли прочли коммит d917f1e8a и приняли закрытие
  находок первого круга. Новые находки сняты с причиной:
  - Описание пустой ленты при `composerDisabled`: это загрузка и отправка, а не запрет ответа.
  - У админки «Повторить»: это её прежняя надпись, и её e2e ждёт этот текст.
  - Остальные находки ждут витрину утром. Это заполнение полей шагом `play` в кадре, цвет
    отметки сбоя против кадра 9019:592 и полоса 769–1079 в окне одобрения витрины. Сюда же
    относятся новые снимки `--tablet-intake-failed`, `--phone-intake-failed` и смена кадра
    `chat--messenger`.
- **Первый круг ревью: снято с причиной.**
  - Колонка ошибки 560 во весь экран: в макете тело 560 (узел 9019:664).
  - Кнопка «Retry» под показанными строками списка: в брифе только ошибка всего списка.
  - Два красных сообщения при сбое проверки и сбое письма: это две разные причины, обе верны.
  - Горизонтальная шапка с точкой: её узкие истории уже несут разделы с `unread`.
  - `Surface` на 1440: основной кадр истории снимается по умолчанию, 1080 и 768 — добавочные.
  - Растяжка чужой проверки «я не робот» с iframe: это шаблон потребителя, кит даёт ячейку во
    всю ширину.
  - Полоса 769–1079 во весь экран: её показали владельцу при одобрении макета.
- **Тесты `message-bus-admin-common-core-util` падают в этой копии и без правки** — 18 из 57,
  «Need to call TestBed.initTestEnvironment() first». Это сбой окружения копии.
- **Файл добавлен:** `libs/message-bus-admin/common/core/util/src/lib/admin-labels.ts` — русские подписи новых ключей кита у админки.
- **Файл добавлен:** `apps/chat-talks-page/src/app/talks-words.ts` — русские подписи новых ключей кита у страницы разговоров.
- **Файл добавлен:** `projects/ui-kit-v2/src/rich-editor/lib/components/chat/stories/component/test-chat-matrix.component.ts` — свой несостоявшийся ответ в истории мессенджера.

- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/empty-state/rt-empty-state.component.html` — цвет знака заглушки ошибки задаёт разметка `[color]`, а не стили.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/empty-state/rt-load-error.ts` — заголовок ошибки чата берётся отсюда; добавлен параметр ключа подписи.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/page-header/rt-page-header.end.spec.ts` — сюда переехал блок тестов кнопки профиля: спек шапки упирался в 500 строк.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/workspace/Overview.mdx` — страница витрины перечисляет входы, и новый вход `background` встал в её таблицу.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/workspace/rt-workspace.model.ts` — тип `IRtWorkspace.Background` для входа фона.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/workspace/stories/component/test-workspace-matrix.component.ts` — история `Surface` рисует случай матрицы с наполненными зонами.
- **Файл добавлен:** `projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/rt-ai-chat.readonly.spec.ts` — тест ждал прежний текст пустой ленты «No messages yet.».
- **Файл добавлен:** `projects/ui-kit-v2/src/rich-editor/lib/components/chat/rt-chat.states.spec.ts` — тест ждал прежний заголовок ошибки разговора.
- **Файл добавлен:** `.claude/rt-kit/assignments.md` — строка назначения копии, её требует проверка при старте работы.
- **Файл добавлен:** `projects/ui-kit-v2/.storybook/__snapshots__/organisms-chat-chat-widget--tablet-intake-failed.png` — снимок истории `TabletIntakeFailed` из первого круга ревью.
- **Файл добавлен:** `projects/ui-kit-v2/.storybook/__snapshots__/organisms-chat-chat-widget--phone-intake-failed.png` — снимок истории `PhoneIntakeFailed` из первого круга ревью.

- **Номера сценариев SC-UKV-2170–2175 сменились на SC-UKV-2177–2182.** После слияния main эти номера заняли
  сценарии цитаты чата (RT-3916), и `check-specs` отказывал шаг 4.3. Отказ от номеров строки «Input»
  решения: 2170 → 2177, 2171 → 2178, 2172 → 2179, 2173 → 2180, 2174 → 2181, 2175 → 2182. Пути тестов
  прежние, свободный номер назвал `pnpm run spec:next-id`. Проверки шагов 2.2, 2.3, 2.4, 2.6 и 2.7 ищут
  прежние номера: их замена ждёт слова владельца.
- **Проверка шага 2.2 заменена:** `set -o pipefail; pnpm exec nx test @rt-tools/ui-kit-v2 --skip-nx-cache --output-style=stream --testFile=rt-chat-widget.component --testNamePattern='SC-UKV-2168|SC-UKV-2181|SC-UKV-2182' --maxWorkers=2 2>&1 | grep -Eo '[0-9]+ passed' | tail -1 | awk '{print $1}'` → >= 3
- **Проверка шага 2.3 заменена:** `set -o pipefail; pnpm exec nx test @rt-tools/ui-kit-v2 --skip-nx-cache --output-style=stream --testFile=rt-chat.component --testNamePattern='SC-UKV-2178|SC-UKV-2176' --maxWorkers=2 2>&1 | grep -Eo '[0-9]+ passed' | tail -1 | awk '{print $1}'` → >= 2
- **Проверка шага 2.4 заменена:** `set -o pipefail; pnpm exec nx test @rt-tools/ui-kit-v2 --skip-nx-cache --output-style=stream --testFile=rt-thread-list.states --testNamePattern=SC-UKV-2179 --maxWorkers=2 2>&1 | grep -Eo '[0-9]+ passed' | tail -1 | awk '{print $1}'` → >= 1
- **Проверка шага 2.6 заменена:** `set -o pipefail; pnpm exec nx test @rt-tools/ui-kit-v2 --skip-nx-cache --output-style=stream --testFile=rt-page-rail.component --testNamePattern=SC-UKV-2177 --maxWorkers=2 2>&1 | grep -Eo '[0-9]+ passed' | tail -1 | awk '{print $1}'` → >= 1
- **Проверка шага 2.7 заменена:** `set -o pipefail; pnpm exec nx test @rt-tools/ui-kit-v2 --skip-nx-cache --output-style=stream --testFile=rt-page-header.component --testNamePattern=SC-UKV-2180 --maxWorkers=2 2>&1 | grep -Eo '[0-9]+ passed' | tail -1 | awk '{print $1}'` → >= 1

- **Высота плавающего окна — 600, макет поправлен.** На шаге 3.4 макет показал окно 672 во всех
  плавающих вариантах «Chat Widget», а кит держит 600 (`--rt-chat-widget-height`). Слово владельца
  05.12 в окне: «600, поправить макет». В файле vyV42sJXccfKNG8yFSCpSL у десяти вариантов
  `Layout=floating` окно `panel` стало 600, тело — 526; форма со сбоем первого письма в нём
  прокручивается.
- **Точка у кнопки меню берёт `section.unread`, а не зовёт `unreadOf` сама** — рейка и шапка
  получают разделы уже разложенными (`toSections`), и их `unread` посчитан `unreadOf`. Решение
  о непрочитанном по-прежнему живёт в `rt-page-header.logic.ts:unreadOf`; второго вызова на тех же
  пунктах нет. Тесты SC-UKV-2170 и SC-UKV-2173 проверяют и пункт панели с `unread`.
- **У обёртки шапки вход `allRead`, `PhonePage` с ним** — данные витрины несут непрочитанный раздел
  «Гости», и точка встала бы во всех кадрах телефона. `PhonePage` показывает меню без точки,
  `PhoneMenuUnread` — с точкой: пара состояний в кадре.
- **`Surface` рабочего стола рисует матрица** — у простой обёртки зоны пустые, а плоские карточки
  видны только с содержимым; вход `part` матрицы стал сигнальным, чтобы история задала его шаблоном.
- **Витрина в режиме разработки в этой копии не рисует ни одной истории** — `@angular/core` попадает
  в бандл дважды (модуль `@angular/core` и `./node_modules/.pnpm/@angular+core…/core.mjs`), и
  проверка Storybook `instanceof Component` ложна; кэш витрины очищен, не помогло. Живая проверка
  идёт по собранной витрине `build-storybook:ui-kit-v2`.
- **Причина второй копии `@angular/core` найдена 05.12 и снята.** В `node_modules` копии лежала
  ссылка `node_modules/node_modules` на `node_modules` основной копии: в основной она ведёт на саму
  себя, а в копию перешла с абсолютным путём. Разрешение ESM изнутри `node_modules` шло по ней, и
  пресет `@storybook/angular` с его `@angular/core` брался из основной копии. Ссылка удалена только в
  копии. После перезапуска история `molecules-emptystate--danger` рисует `rt-empty-state`, и в бандле
  нет ни одного модуля вне копии.
- **Точка 4×4 стоит сверху 8, справа 6 в кнопке 36** — так её рисует вариант «Шапка телефона»
  макета (узлы 9045:1097 и 9045:1187).
- **Сверка блока на шаге 3.4: 512 чисел из 512.** Виджет — 327, заглушки чата и списка — 107, свой
  несостоявшийся ответ мессенджера — 28, рабочий стол и точка у кнопки меню обеих шапок — 50.
  Числа лежат в `figma-numbers.json` и `showcase-numbers.json` этой папки. Заглушки чата сверены
  от их собственного края: ширину колонки чата в истории задаёт рамка обёртки (558 против 560).
- **Расхождения с поведением кита, которое было до задачи, исправлены в макете.** Правило
  записано 05.12: что было в ките до задачи, макет повторяет; что задача добавляет, код берёт из
  макета.
  - «Chat Bubble» `Side=own, Status=failed, View=messenger` (9019:592): кнопка повтора стала 40
    со значком 20 (в ките `rt-icon-button` среднего размера), отметка сбоя и кнопка стоят группой
    с шагом 2. Пузырь — 92 в высоту.
  - «Workspace» `Cards=true` обоих фонов (7281:2510, 9049:575): колонка списка 322, боковая 362.
    Кит кладёт рамку карточки снаружи ширины 320 и 360.
  - Плоских карточек на 375 в макете не было: добавлен кадр 9079:575 «Workspace · Cards=true ·
    375 · плоские карточки (RT-3933)» — белый фон, середина во всю ширину, без рамки и скругления.
  - До этого на шаге: подпись заглушки 120% (19), описание заглушки во всю ширину до 320,
    «Message» прижат к верху, тело формы со сбоем прижато к низу, третий быстрый вопрос.
- **Расхождения кита с макетом исправлены в ките.** Заголовок заглушки взял целый пиксель строки
  (`round(1em * var(--rt-leading-tight), 1px)`, 19 как у макета). Кнопка действия заглушки потеряла
  свой отступ сверху: от описания её отделяет общий шаг стопки. Колонка заглушки виджета во весь
  экран уже на два поля тела (528). Сообщение о сбое первого письма прокручивает форму к себе: в
  окне 600 оно стоит ниже края прокрутки. Замер 05.12: на 1440, 768 и 375 сообщение видно целиком.

## Sessions

### 2026-12-04

- Бриф прочитан, макет проверен: все пятнадцать пунктов в файле vyV42sJXccfKNG8yFSCpSL нарисованы.
- Копия получила имя `rt-chat-widget-fixes` и строку назначения по требованию блокирующей проверки.
- Разбор промаха «гард окна одобрения судит основную копию» отправлен в приёмник: `agent-kit propose` ответил «разборы → 2026-12, запись дописана».
- Три роли прочли план; проверки 2.8, 2.9, 3.2 и 4.3 исправлены до одобрения, потому что `plan-red` нашёл их зелёными до работы. Владелец одобрил макет и план, `plan-red` записал отметку для отпечатка 03a98cefd259.

## Handover of the session

Put together by a hook before the compaction of the context (auto).

**Working tree:** /Users/eyhenij/WebstormProjects/rt-tools/.claude/worktrees/magical-kirch-a49023
**Branch:** RT-3933-chat-widget-fixes

### Where we stand at the minute of the compaction

- **State:** `этап-идёт`
- **Stage:** 3 of 4 — Витрина
- **Next step:** 3.5 одобрение витрины после снимков затронутых историй
- **PR:** not open yet

The progress in full — `docs/tasks/RT-3933-chat-widget-fixes/progress.md`; the plan lies next to it.

### Uncommitted

```
 M docs/tasks/RT-3933-chat-widget-fixes/progress.md
 M projects/ui-kit-v2/src/lib/components/empty-state/rt-empty-state.component.scss
 M projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.component.html
 M projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.component.scss
 M projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.component.ts
?? docs/tasks/RT-3933-chat-widget-fixes/figma-numbers.json
?? docs/tasks/RT-3933-chat-widget-fixes/showcase-numbers.json
```

### Commits over the main branch

```
a99ebffb2 docs(rt:ui-kit-v2): проверки шагов 2.2–2.7 ищут новые номера сценариев (RT-3933)
347e988a5 test(rt:ui-kit-v2): сценарии виджета чата получили свободные номера SC-UKV-2177–2182 (RT-3933)
028a42e63 docs(rt:ui-kit-v2): второй круг ревью правок виджета чата и файлы вне плана (RT-3933)
d917f1e8a fix(rt:ui-kit-v2): правки виджета чата после первого круга ревью (RT-3933)
6cd662244 Merge remote-tracking branch 'origin/main' into RT-3933-chat-widget-fixes
25e81a760 docs(rt:ui-kit-v2): описание виджета чата — порог 1080, колонка 560, вид ошибки и соседние части (RT-3933)
917786295 feat(rt:ui-kit-v2): истории новых состояний виджета, заглушки, рабочего стола и шапки (RT-3933)
426213cce docs(rt:ui-kit-v2): этап кода правок виджета чата закрыт (RT-3933)
41d9fa306 chore(rt:ui-kit-v2): порог веса кита после новых подписей (RT-3933)
74f934c0e feat(rt:ui-kit-v2): точка непрочитанного у кнопки меню телефона (RT-3933)
4e79a1602 feat(rt:ui-kit-v2): вход фона рабочего стола и плоские карточки уже 768 (RT-3933)
1c3c272e3 feat(rt:ui-kit-v2): заглушки ошибок чата, списка и виджета, сбой первого письма и окно во весь экран уже 1080 (RT-3933)
8cfa4c598 feat(rt:ui-kit-v2): вид ошибки у заглушки rt-empty-state (RT-3933)
ca538ce46 docs(rt:ui-kit-v2): одобрение макета и ход работы правок виджета чата (RT-3933)
08030dfe7 docs(rt:ui-kit-v2): план правок виджета чата, заглушек ошибок, рабочего стола и шапки (RT-3933)
e01e9be37 docs(rt:ui-kit-v2): уточнение задачи правок виджета чата по макету (RT-3933)
```

Written by a hook before the compaction of the context. Everything standing here is checked
against the tree: a handover retells what was written and describes the minute it was put together.
