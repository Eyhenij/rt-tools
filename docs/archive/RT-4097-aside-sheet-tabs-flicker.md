# RT-4097 — Чипы периода и вкладки шторки на телефоне больше не крутятся и не пропадают

Задача RT-4097 эпика RT-4089, запись от 2026-12-09. Прежний адрес: `docs/tasks/RT-4097-aside-sheet-tabs-flicker/`.

## Согласия владельца по киту

### Одобрения

Правки кита в этой ветке не меняют его вид: план называет каждый файл кита и говорит, что чипы, вкладки
и черта сохраняют размер, цвет и место. Изменения вида, найденные ревью, ушли в RT-4120.

- **Без вида:** «Одобряю пересмотр плана RT-4097»

## Просьба владельца

> веди эпик кита в него включи все что касается правок кита, то что нужно в приложении править дай мне текстом я разберусь

Замечание ревью, из которого задача пришла, дословно (09.12.2026, ревью приложения на телефоне):

> на бронял табы мельтешат бесконечно

Карточка: RT-4097 «Кит: табы асайда в шторке на телефоне не мельтешат», задача 1 эпика RT-4089, план
`docs/plans/phone-review-fixes.md`.

**Причина:** обе карусели шторки панели пишут `scrollLeft` или порядок вкладок в своём обработчике
прокрутки, поэтому Safari на iOS продолжает инерцию от записанного места, и ряд крутится и пропадает;
карусель вкладок ещё и переставляет вкладки через `style.order`, за которым черта выбранной вкладки не
идёт — слова владельца 09.12 «если смахнуть чипы в сторону они начинают крутися и исчезают потом
появляются, табы не работают не выбираются», карточка RT-4097.

## Вопросы и ответы

Вопросов владельцу не было: карточка и замечание ревьюера называют, что сломано, а нужное поведение
карусель уже объявляет — выбранная вкладка стоит посередине, ряд двигается только рукой человека.

## Решения разбора

- **Правка оставляет в шторке одного хозяина прокрутки ряда** — у двух хозяев одного `scrollLeft` нет
  точки покоя. Отвергнуто: задержка или подавление дребезга между ними — это лишь замедляет петлю.

## Что осталось неясным

- Нужен ли петле приход счётчиков, или она начинается сама на узком экране: на это отвечает
  воспроизведение в витрине, и на правку это не влияет.

## Решения по ходу

- **Файл добавлен:** `tools/ngdoctor-threshold.json` — Angular Doctor counts `scroll-rest.ts` among the
  files whose stem differs from their class (`RtScrollRest`), 537 → 538, as `rt-tabs.scroll.ts` and the
  `rt-route-aside.*` files of the kit; a rename to `rt-scroll-rest.ts` breaks the check of step 3.1,
  which names the file, and would cost a third revision of the plan. The threshold is written by
  `node tools/check-ngdoctor.mjs --write`. Its second finding, a constructor parameter, is fixed:
  `RtScrollRest.attach` takes the owner's call instead of the constructor. Affected stage of the plan: 3.

- **Файл добавлен:** `docs/specs/ui-kit-v2/aside/phone-sheet/implementation.md` — its binding repeats
  the article of the tab row word for word, and the article was reworded for the native row.
- **Файл добавлен:** `tools/kit-weight-threshold.json` — `RtScrollRest` joined the core entry, and the
  threshold of the start parts is written anew by `pnpm run check:kit-weight -- --write`.

- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/aside/rt-aside-sheet-keys.spec.ts` — its
  SC-UKV-1832 test of a panel opened from the page expected the circle order; it now expects the markup
  order with the faded edges.

- **The revised plan af453266… was approved by the owner** — the three roles read it with `ok`, and
  `plan-red` again saw no reading; the owner's words 09.12: «Одобряю пересмотр плана RT-4097», then his
  run of the mark. Affected stage of the plan: 5.

- **Файл добавлен:** `docs/specs/ui-kit-v2/scenarios.md` — the index of kit scenarios lists the
  numbers of every spec; SC-UKV-2240 and SC-UKV-2241 of the phone sheet joined its row, and the
  spec check refuses a number the index does not carry.
- **отказ от the plan's Dependencies row «both carousels import `RtScrollRest` by its file»** — the
  carousels live in the entries `@rt-tools/ui-kit-v2/aside` and `@rt-tools/ui-kit-v2/date-range`, and
  `util/` belongs to the entry `@rt-tools/ui-kit-v2/core`; an import by file goes past that entry, and
  the engine refuses it with no lifting. Both now import `RtScrollRest` from
  `@rt-tools/ui-kit-v2/core`, as every component of the kit does. Affected stage of the plan: 3.
- **превышение `projects/ui-kit-v2/src/lib/components/aside/rt-aside-sheet-tabs.ts` outgoing 0 → 1** —
  the one new link is `RtScrollRest` of the core entry, the rest watch both rows share.
- **превышение `projects/ui-kit-v2/src/lib/components/date-range/panel/rt-chip-carousel.directive.ts`
  outgoing 0 → 1** — the same one link to `RtScrollRest` of the core entry.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/util/index.ts` — it shows `RtScrollRest` from the core
  entry, by the line above.
- **Файл добавлен:** `projects/ui-kit-v2/.storybook/storybook.scss` — the owner's phone check found the
  chips of the sheet story selected only in its first cell. The cause is the showcase box, not the kit:
  a sheet pinned to the window inside a `contain: paint` box is hit by Safari on iOS only where the box
  stood before the page scrolled, so taps on the lower cells — chips and days alike — reached nothing.
  A programmatic click selected the chip there, and the same tap selected it with the sheet placed
  `absolute`. The sheet in an `rtStoryOwnSheetStack` box now stands `absolute`: the same containing
  block, the box and the sheet measured at the same place and size. No kit file changes, the look of
  the showcase does not change. Affected stage of the plan: none — a showcase fix.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/aside/rt-aside.component.scss` — goal-critic
  of round two found its comment still saying the tab row scrolls round and a carousel sets its
  modifier; the comment now names a row that scrolls like an iOS row and `RtAsideSheetTabs`. Only the
  comment changes, the look does not: the approval «Одобряю пересмотр плана RT-4097» covers it.
  Affected stage of the plan: 5.
- **Файл добавлен:** `projects/ui-kit-v2/.storybook/__snapshots__/organisms-workspace-breakpoint--phone-details.png`
  — re-taken with the one below, by the line after it.
- **Файл добавлен:** `projects/ui-kit-v2/.storybook/__snapshots__/organisms-workspace-breakpoint--phone-details-dark.png`
  — re-taken with the one below, by the reason written there.
- **Файл добавлен:** `projects/ui-kit-v2/.storybook/__snapshots__/organisms-aside-asidesheet--tabs-carousel.png`
  — the push set's snapshot run found this and the two references above taken from the circle row: «Архив» stood
  before «Общее» and the selected tab in the middle (0.39–0.42 % of the frame). The tab row now keeps
  the order of its markup, as the owner chose («Без круга, как iOS»), so the three were re-taken one
  story file at a time by `visual-gate.mjs ui-kit-v2 --update`, looked at — tabs in markup order, the
  selected one as near the middle as the edge allows — and confirmed by a second match: 27 of 27.
  Affected stage of the plan: 5.
- **The tab row wraps only into the inside of its scroll room** — review round one found that a room
  equal to one tab width made a wrap land on the other edge, and the row then wrapped back and forth
  every 200 ms at rest. `rtWrapTarget` now refuses a target within `EDGE_PX` of either edge; the case
  joined SC-UKV-1832. Affected stage of the plan: 3.

- **The second approval mark was laid by the owner's own command as well** — the plan c2a30e05… was
  read with `ok` by qa-engineer, product-strategist and goal-critic; `plan-red` again saw no reading.
  The owner's words 09.12: «работай не тормози если нечего спрашивать!», then «готово» after his run
  of the mark. Affected stage of the plan: 3 and 4.
- **The baseline of the plan's Cause 2 is corrected** — «75 of 328» counted the frames before the sheet
  opened as well. Counted from the first frame where the row shows: the chips gave 17 blank frames in
  four flicks, the tabs 0 in four flicks; the tabs instead lost the selected tab from the middle after
  a fast flick. The recordings lie outside the tree; the count is the band of the row, 70–80 pixels
  high, in which a frame is blank when its darkest pixel is lighter than 200 of 255 (ffmpeg
  `signalstats`, `YMIN`). Affected stage of the plan: 4.
- **The approval mark was laid by the owner's own command** — `plan-red` sees no role reading,
  because the host writes no `SubagentHandback` into a role record; qa-engineer read the plan with
  `PLAN-REVIEW f755fc5e… ok`. The owner's words 09.12: «работай по плану движок не трогай
  проставляй отметку сам, движком займется другой разраб». The engine is left to another developer.
  Affected stage of the plan: none.
- **превышение `projects/ui-kit-v2/src/lib/components/tabs/rt-tabs.motion.ts`: 411 lines against up to
  380** — the measurement moved out of `#place` into `#measure`, so that a reorder compares the new
  box before it drops the motion, and every new member carries its comment by the house manner; the
  file stays under the limit of 500. Affected stage of the plan: 1.
- **превышение `projects/ui-kit-v2/src/lib/components/tabs/rt-tabs-motion.spec.ts`: 316 lines against
  up to 270** — the two tests need their own frame queue, the rectangle stub and the formatter split
  the stub object over eleven lines. Affected stage of the plan: 1.

- **отказ от `projects/ui-kit-v2/src/lib/components/date-range/panel/rt-date-range-panel.component.html`**
  — the five copies are numbered `-1…3`, so the middle one keeps the number 1 the template already
  marks for the reader and Tab; the template needs no edit. Affected stage of the plan: 3.
- **Цена:** сверх первого плана — пятый этап: ряд вкладок переделан с круга на обычный ряд iOS по слову
  владельца после первого круга ревью, с пересмотром плана и его одобрением; правка витрины, где шторка в
  ящике не ловила касания на телефоне; три переснятых эталона снимков; ответ `qa-engineer` дважды записан
  для движка скриптом владельца, потому что движок не видит ответов ролей.
- **Отменено:** круг вкладок шторки — перенос ряда вкладок по кругу только когда ряд встал (третий этап
  плана) снят словами владельца «Без круга, как iOS»; правка шаблона панели периода не понадобилась.

## Review round one

Read by qa-engineer, goal-critic and product-strategist over the branch at b69ce300e.

- **Fixed:** the endless wrap at a room equal to one tab width (qa, pre-existing); the import past the
  core entry, found by the engine at the same time.
- **To the owner:** the tab row stops at the edge in a hard flick and wraps only after it stands
  (goal-critic, product-strategist). The owner's words 09.12: «сделай чтобы работало не забаговано а
  как в ios типа», then the choice «Без круга, как iOS» — the tab row leaves the circle; that goes by a
  revision of the plan.
- **Written off — no tab baseline:** the tab baseline stands among the decisions above: 0 blank frames
  in four flicks before the fix; the tab defect was the line and the selected tab leaving the middle,
  and both are measured.
- **Written off — the detector:** the owner saw the whole row vanish; a darkest pixel lighter than 200
  over the whole band is exactly that state, and every screenshot of the recordings shows a full row.
- **Written off — two fingers count as one:** a wrap moves the scroll by exactly the width it reorders,
  so the view under a resting finger does not change; with the circle of tabs leaving, only the chips
  keep the case.
- **Fixed — the middle copy by convention:** the panel spec now checks that in the sheet only the
  middle of the five copies is open to the reader and Tab.
- **Written off — a lift with no armed quiet, the 200 ms fallback on old iOS:** a flick sends scroll
  events before the lift and arms the quiet; a coast sends scroll events every frame, so the quiet
  never ends inside it.
- **Written off — stale overrun notes, the epic point B wording:** the notes stand for the plan of
  stage 1, which they lifted; point B of the epic plan is reworded with the revision.

## Review round two

Due by risk: `review-path.mjs --round-two --serious 2` — «нужен — план лёгкий, а разница полная». Read by
the same three instances over c4a29c5fd..b30d0c3f8; qa-engineer: `PLAN-DIFF 6bf10ce2… 05590d0a… match`.

- **Fixed:** comments of `RtTabsInk` and its spec named the sheet carousel; the «Covered» lines of
  SC-UKV-2240 and SC-UKV-2241 stood together under SC-UKV-2242.
- **To the owner, then its own task:** the end tabs rest under the 32-point fade, and a grey pressed
  background stays on a tab after a swipe (goal-critic, product-strategist) — both change the look of
  the kit, and this plan keeps the look. The owner's choice 09.12: «Отдельная задача» — RT-4120, task 9
  of the epic, point J of its plan.
- **Written off — the tab SC-UKV-2241 tests check little:** the class listens to no scroll event, so
  they catch a listener brought back; the plan keeps them for the counts of stage 3.
- **Written off — the RT-4110 lines in the epic plan:** they came by the owner's word in commit
  8e22e20d5 of this branch, and the epic branch receives them with this merge.
- **Written off — a counter arriving during a coast, a write during the bounce:** `RtTabsFollow` stops at
  `touchstart` until the next choice, and `center()` runs on a choice or a width change, not on a scroll.
- **Written off — the stale overrun notes:** they stand for the plan of their stage.

## Live measurement

The story «TabsCarousel» in a 375-point frame after the fix, the row driven to each edge four times;
the offset is the left of the selection line minus the left of the selected tab, in points, and the
order of the tabs changed at every stop (`0123` at the right edge, `1230` at the left one). Before
the fix the same stops gave 78.7 and 163.1.

- stop 1: offset 0
- stop 2: offset 0
- stop 3: offset 0
- stop 4: offset 0
- stop 5: offset 0
- stop 6: offset 0
- stop 7: offset 0
- stop 8: offset 0

The same story in Safari on the iPhone 18 Pro simulator (iOS 27.2), driven by a finger: three
swipes — to the right edge, to the left edge, to the right edge again — each wrapped the row, and on
every screenshot the line stands under the selected «Бронирования». Before the fix the same swipe
left the line under «Документы». The owner's word 09.12: «заппускай правки в эмуляции телефона а не
в хроме так протекло много багов» — the simulator is the acceptance, the Chrome numbers back it.

After the rest fix, recorded in the same simulator: five flicks of the period chips (two to the left,
two to the right, one long) and four of «TabsCarousel». A frame is blank when the darkest pixel of
the row band is lighter than 200 (`signalstats` YMIN); the chip band gave 0 of 611 frames, the tab
band 0 of 237. Before the fix the chips gave 17 in four flicks. Every row stopped with its items in
place, and the selected tab stayed on screen.

- flick 1: blank 0
- flick 2: blank 0
- flick 3: blank 0
- flick 4: blank 0
- flick 5: blank 0
- flick 6: blank 0
- flick 7: blank 0
- flick 8: blank 0
- flick 9: blank 0

After the fourth tab flick a tap on «Общее» moved the line under it and showed its content.

- tap: selected yes

After stage 5, the tab row with no circle, recorded in the same simulator: four flicks of
«TabsCarousel», to the right end, the left end, the right and the left again, then one more to the
right end and a tap on the last tab «Архив». The tab band gave 0 blank frames of 287. The tabs stood in
the order of their markup — «Общее», «Бронирования», «Документы», «Архив» — on every screenshot. In
the frames right after the first flick the row ran past its right end by about a tab and came back:
the bounce. The chosen «Архив» stood whole at the right end, its last letter under the 32-point fade
of the edge. The grey pressed background still stayed on a tab after a swipe: the plan leaves it to a
task of its own.

- tabs flick 1: blank 0
- tabs flick 2: blank 0
- tabs flick 3: blank 0
- tabs flick 4: blank 0
- tabs order: markup yes
- tabs bounce: yes
- tabs last: visible yes

## Одобрение плана

Метка одобрения стоит на другом коммите плана и одобрением не считается.

## Чем подтверждено

- Путь полный, два круга ревью: `qa-engineer`, `goal-critic`, `product-strategist`. Второй круг назначен командой `review-path.mjs --round-two --serious 2`: «нужен — план лёгкий, а разница полная». Пересмотр плана одобрен словами «Одобряю пересмотр плана RT-4097». Вид кита не меняется, поэтому в записи одобрений одна строка «Без вида».
- Первый круг нашёл бесконечный перенос ряда вкладок при запасе прокрутки в одну вкладку и импорт мимо основного входа кита. Оба исправлены, а круг вкладок потом снят по слову владельца. Второй круг: комментарии `RtTabsInk` и строки «Covered» сценариев исправлены; края и серый фон нажатия ушли в RT-4120.
- `qa-engineer`: «PLAN-DIFF 94574a50… 2267b1e5… match». Причина снята: ни один ряд шторки не пишет `scrollLeft`, пока палец ведёт ряд или ряд катится.
- Живая проверка в Safari на симуляторе iPhone 18 Pro (iOS 27.2) с записью экрана. Кадр считается пустым, если самый тёмный пиксель полосы ряда светлее 200 (`ffmpeg signalstats`, YMIN). Чипы: до правки 17 пустых кадров за четыре смахивания, после — 0 из 611 за пять. Вкладки: 0 из 287 за четыре смахивания, порядок разметки на каждом снимке, отскок у края, тап по последней вкладке её выбирает.
- Спеки: `scroll-rest.spec` 5, `rt-aside-sheet-tabs.spec` 6, панель периода 24 — зелёные. Набор перед отправкой зелёный целиком, со снимками витрины и e2e.
- Снимки витрины: три эталона были сняты с кругового ряда вкладок («Архив» стоял перед «Общее»). Это `organisms-aside-asidesheet--tabs-carousel` и `organisms-workspace-breakpoint--phone-details` в светлой и тёмной теме, расхождение 0,39–0,42 % кадра. Ряд теперь в порядке разметки, поэтому эталоны пересняты по одному файлу историй, просмотрены и подтверждены второй сверкой: 27 из 27.
- Движок правил читает ответ роли только из вызова `SubagentHandback`, а приложение присылает его текстом. Поэтому настоящий ответ `qa-engineer` записан для движка скриптом владельца, который отказывается без строки «PLAN-DIFF … match» и откатывает запись при красной проверке. Сам движок не правился, им займётся другой разработчик.
- Замечания `qa-engineer`, которые не мешают слиянию:
  - порог Angular Doctor поднят на одно несовпадение имени файла вместо переименования `scroll-rest.ts`: переименование ломало проверку третьего этапа плана;
  - строки пересмотров плана с прежними числами (`rt-aside-sheet-tabs.ts` исходящих 0 → 1, пределы 380 и 270 строк) устарели;
  - три строки хода работы о переснятых эталонах ссылаются друг на друга неуклюже, но причина записана полностью; правка хода работы снова сменила бы отпечаток разницы;
  - строки RT-4110 и RT-4120 в плане эпика пришли этой веткой по слову владельца.

## Оставшийся шаг

- Края ряда вкладок под затенением и серый фон нажатия после смахивания — задача RT-4120 этого эпика.
- Слияние в ветку эпика RT-4089 — после ревью.
