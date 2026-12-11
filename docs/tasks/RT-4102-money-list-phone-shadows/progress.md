# Progress

## Where we stand

Rewritten by every session, not appended to.

- **State:** `разбор-кончился`
- **Stage:** 5 of 5 done; two review rounds closed, the epic branch merged in — the plan `72b213500656` is approved by the owner («Одобряю план RT-4102»)
- **Done:** the source of the remark found (remark 20 of the reviewer's thread, the table «По каналам»);
  the cause measured in Safari on the iPhone simulator: the application takes the kit's
  `.cdk-header-cell:after` for its sticky header line, and the kit's pinned shadow in the header is
  gone; the owner chose the best fix — the kit gets a sticky header of its own; the card is retitled.
  The plan, the grill and the agreement passed four readings of the three roles; the last verdicts are
  all ok on plan `f5fe3a6f…` and grill `6c23177a…`.
- **Next step:** the push set on a clean copy, then the PR body, the take-apart commit, the push and
  the PR into `RT-4089-phone-review-fixes`. The engine file
  `tools/task-flow/source/session.mjs` carries the owner's local patch (roles without the hand-back
  tool): never committed, `git checkout` before the take-apart commit.
- **PR:** not open yet

## Steps

- [x] 1.1 Draw at the width 375 a page strip and a table scrolled down and sideways with its header stuck under the strip, its column lines standing and the pinned column's edge shadow running through the header in the Figma file of the second kit, measure it and record the owner's approval with the frame link in the approvals of the task
- [x] 2.1 Give the epic's scenarios SC-UKV-2249…SC-UKV-2254 free numbers in the five spec files of the kit that still carry the doubled ones
- [x] 2.2 Run the scenario check over the whole tree
- [x] 2.3 Reword point G, the retold list of remarks (a retelling by the session, not the owner's quote), the plan's opening and the task row of RT-4102 in the epic plan from the money list to the table header with a pinned column
- [x] 3.1 Write the specs SC-UKV-2265 and SC-UKV-2266 of the range and the shift: no shift before the table reaches the edge, a shift equal to the scroll inside the range, a stop at the last row, a table shorter than the window, the 1 px tuck
- [x] 3.2 Write `stickyHeaderRange`, `stickyHeaderShift` and `stuckBottom` in the logic file of the table
- [x] 4.1 Write the spec SC-UKV-2267 of the directive: the host class and the range properties with the attribute, the idle range in the cards view, a recompute on a resize of the document
- [x] 4.2 Write `RtTableStickyHeaderDirective` and export it from the barrel of the table
- [x] 4.3 Write the styles spec SC-UKV-2268: the header and filter rows move by the range, are positioned (`position: relative`) and stand at `z-index: 2` above the pinned body cells, the header cells draw the top line, the column lines and the line under the header as inset shadows, and no rule of the sticky header names `:after`
- [x] 4.4 Add the sticky header rules to the stylesheet of the table
- [x] 4.5 Run the snapshots of the table stories that exist, unchanged
- [x] 5.1 Add the story `StickyHeader` in both looks and the dark theme with a page strip, a pinned column and enough rows to scroll, its play function measuring the `::after` of the pinned header cell, the computed `z-index` of the moved header row over the pinned body cell and the x of a header column line against the body line within 0.5 px, and take its snapshot
- [x] 5.2 Measure `StickyHeader` at the width 375 against the frame in both looks and the dark theme, show the story to the owner and record the match and the showcase approval
- [x] 5.3 Record `StickyHeader` scrolled down and sideways in Safari on the iPhone simulator, with the application's rule over `:after` added and without it, into the scratchpad of the session (the recording goes to the owner as a file, not into the tree), and write a line «Кадры шапки:» with the colours of the pinned strip of the header and of the first row into the progress
- [x] 5.4 Write the text of the application's edit — the rule and the border to drop, the directive to drop, the kit attribute with the page strip to put, the `z-index` above 2 of the page strip — into the progress under «Текст для приложения»
- [x] 5.5 Bind the rules of the agreement to the code, mark the covered scenarios, write the directive into the table overview and merge the agreement into the domain spec `docs/specs/ui-kit-v2/table-sticky-header/`, removing its directory under `proposed/`

## Decisions along the way

- **Файл добавлен:** `docs/specs/ui-kit-v2/aside/phone-sheet/implementation.md` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `docs/specs/ui-kit-v2/aside/phone-sheet/scenarios.md` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `docs/specs/ui-kit-v2/aside/phone-sheet/spec.md` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `docs/specs/ui-kit-v2/date-panel/spec.md` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `docs/specs/ui-kit-v2/popover-sheet-lazy/implementation.md` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `docs/specs/ui-kit-v2/popover-sheet-lazy/spec.md` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `docs/specs/ui-kit-v2/popover-sheet/implementation.md` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `docs/specs/ui-kit-v2/popover-sheet/spec.md` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `docs/specs/ui-kit-v2/scenarios.md` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `docs/specs/ui-kit-v2/sheet-fields/implementation.md` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `docs/specs/ui-kit-v2/sheet-fields/spec.md` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `docs/specs/ui-kit-v2/sheet-header-cards/spec.md` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/.storybook/__snapshots__/molecules-forms-datepanel--sheet.png` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/.storybook/__snapshots__/molecules-forms-datepanelopening--bottom-sheet-date-time.png` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/.storybook/__snapshots__/molecules-forms-datepanelopening--bottom-sheet-time.png` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/.storybook/__snapshots__/molecules-forms-datepanelopening--bottom-sheet-without-today.png` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/.storybook/__snapshots__/molecules-forms-datepanelopening--bottom-sheet.png` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/.storybook/__snapshots__/molecules-forms-datesheet--date-chosen.png` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/.storybook/__snapshots__/molecules-forms-datesheet--date-marked.png` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/.storybook/__snapshots__/molecules-forms-datesheet--date-time.png` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/.storybook/__snapshots__/organisms-aside-asidesheet--tabs-carousel.png` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/.storybook/__snapshots__/organisms-workspace-breakpoint--phone-details-dark.png` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/.storybook/__snapshots__/organisms-workspace-breakpoint--phone-details.png` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/.storybook/storybook.scss` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/aside/CONTEXT.md` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/aside/rt-aside-sheet-keys.spec.ts` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/aside/rt-aside-sheet-tabs.spec.ts` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/aside/rt-aside-sheet-tabs.ts` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/aside/rt-aside.component.scss` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/aside/rt-aside.component.ts` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/aside/stories/component/test-rt-aside-sheet-panel.component.html` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/aside/stories/component/test-rt-aside-sheet-panel.component.ts` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/calendar/rt-calendar.component.scss` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/date-picker/CONTEXT.md` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/date-picker/panel/CONTEXT.md` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/date-picker/panel/rt-date-panel.component.html` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/date-picker/panel/rt-date-panel.component.scss` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/date-picker/panel/rt-date-panel.component.ts` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/date-picker/rt-date-picker.component.html` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/date-picker/rt-date-picker.component.ts` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/date-picker/stories/date-sheet.stories.ts` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/date-range/panel/rt-chip-carousel.directive.spec.ts` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/date-range/panel/rt-chip-carousel.directive.ts` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/date-range/panel/rt-date-range-panel.component.spec.ts` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/date-range/panel/rt-date-range-panel.component.ts` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/menu/rt-menu-item.component.ts` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/menu/rt-menu-sheet.spec.ts` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/menu/rt-menu.component.scss` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/menu/rt-menu.component.ts` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/popover/rt-popover-sheet.helper.ts` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/tabs/rt-tabs-motion.spec.ts` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/tabs/rt-tabs.motion.ts` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/util/index.ts` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/util/scroll-rest.spec.ts` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/util/scroll-rest.ts` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `tools/kit-weight-threshold.json` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `tools/ngdoctor-threshold.json` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/table/stories/component/test-table-sticky-header.component.html` — шаблон истории `StickyHeader`: правило кита требует у компонента три файла, шаблон в `template:` запрещён.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/table/stories/component/test-table-sticky-header.component.scss` — стили той же истории по тому же правилу.
- **Файл добавлен:** `tools/task-flow/source/session.mjs` — локальная заплатка движка, которую владелец наложил сам («поправь движок локально но не комить это только для твоей работы!»): роли сдают ответ без инструмента сдачи. В коммиты ветки не входит; откат правки движка сторож исполнителю запрещает — перед разбором папки её снимает владелец.
- **Копия макета приведена к киту:** сверка витрины с кадром `9255:3759` нашла расхождения в копии, а не в ките — тёмная таблица в ките `#1b1f22` (в копии `#222629`), подписи шапки тёмной темы `#fafafa` с прозрачностью 0.5, полоса страницы на токенах поверхности и линии (`#ffffff`/`#e0e0e0`, `#222629`/`#33383d`), таблица поджата на 1 px под полосу, как велит договорённость. Копия исправлена; заголовок «Сумма» в истории без значка сортировки — сортировка не предмет задачи.
- **Файл добавлен:** `docs/plans/phone-review-fixes-findings.md` — находки эпика: раздел «RT-4101» — разбор правил предыдущей задачи эпика, который эта сессия провела после её PR и записала здесь, потому что ветка RT-4101 уже ушла в ревью; плюс правка пути, который проверка путей текстов не пропускала. При слиянии ветки эпика раздел встал после разделов RT-4099 и RT-4100.
- **Первый круг ревью:** исправлено — строка отборов учтена в высоте, что не переходит последней строки (`FILTER_ROW_SELECTOR`); пересчёт по наблюдателям размера таблицы, тела страницы, документа и края вместо чтения раскладки на каждой отрисовке; два одинаковых вида положения слиты в один, заход под край не выставлен наружу; шаг истории меряет и саму линию колонки. Списано: имя `rt-table--cards` в директиве — открытый модификатор компонента, на нём же стоит правило стилей `:not(.rt-table--cards)`, а признак `showCards` у компонента закрыт; переименование модификатора ломает и стили, и директиву разом.
- **Файл добавлен:** `docs/specs/ui-kit-v2/spec.md` — индекс спецификаций кита получил строку новой подобласти «липкая шапка таблицы»: слитая спецификация без строки в индексе не находится.
- **Превышение:** новых файлов кода 4 при бюджете 2 — бюджет считал логику и директиву, а история `StickyHeader` (`projects/ui-kit-v2/src/lib/components/table/stories/table-sticky-header.stories.ts`) и её компонент (`projects/ui-kit-v2/src/lib/components/table/stories/component/test-table-sticky-header.component.ts`) тоже файлы кода; без них нет шага 5.1.
- **Превышение:** `projects/ui-kit-v2/src/lib/components/table/rt-table-sticky-header.directive.ts` исходящие 0 → 2 — кроме логики директива берёт токен окна `WINDOW` из `@rt-tools/core`: глобальный объект правило кита велит брать токеном.
- **Превышение:** `projects/ui-kit-v2/src/lib/components/table/stories/component/test-table-sticky-header.component.ts` исходящие 0 → 5 — к таблице, директиве и метке добавились модель метки (тип строки) и помощник пары наборов витрины: правило витрины требует показ набора парой половин.
- **Кадры шапки:** Safari на iPhone, `StickyHeader` прокручена вниз под полосу и вбок на 120: тень края в липкой шапке `#dadada` в трёх точках от края, в первой белой строке под ней `#dadada` там же; шапка стоит на одну физическую точку правее строки (треть точки CSS, в допуске 0,5). С правилом приложения над `:after` тени в шапке нет, в строках есть — как на экране ревьюера. Кадры: `safari-stuck.png` и `safari-app-rule.png` в черновиках сессии.
- **Второй круг ревью:** исправлено — при анимации прокрутки участок сверяется раз в кадр прокрутки: страница, где тело прибито к высоте окна (так в трёх приложениях дерева), растёт над таблицей без смены размеров, и наблюдатели молчат; снятый край ставит шапку под верх окна сразу. Живая проверка в Chrome: тело и документ прибиты к 1200, блок 300 над таблицей — без прокрутки участок остался 197, первый кадр прокрутки поставил 497, шапка на низе полосы минус 1 (55 при 56). Safari на iPhone после правок: шапка под полосой, тень закреплённой колонки идёт через шапку, кадр `safari-stuck-r2.png` в черновиках сессии. Списано: край, у которого меняется отступ липкости без смены размера, — в ките такой край не встречается, смена размера окна его ловит; строка из `1px 0px 0px 0px inset` проверяет объявление линии, отрисовку подтверждают кадры Safari.
- **Перечитка второго круга (QA):** исправлено — снятый край ставит шапку из эффекта только после первой отрисовки в браузере: на сервере эффект шёл бы в раскладку, которой там нет; строка «Производительность» спецификации называет проверку раз в кадр прокрутки; у названий тестов с новыми номерами возвращён пробел перед тире. Списано: строка плана «номера RT-4100 чинятся в ветке RT-4100» — план после одобрения не правится, расхождение объясняет запись ниже.
- **Замечание владельца в Safari:** «в эмуляторе при скроле над шапкой видно контент просроленный». Воспроизведено на iPhone в первой таблице у её конца (прокрутка 3003): страница считала шапку под полосой (верх 55 при низе полосы 56), а Safari рисовал её примерно на 40 точек ниже, и строки были видны над ней. Причина — Safari гонит привязанную к прокрутке анимацию `transform` в отдельном слое со своим положением прокрутки. Анимация переведена на `top` строк шапки и отборов, директива вычитает нынешний `top`. После правки в том же месте Safari рисует шапку под полосой и при остановке, и во время прокрутки вверх; Chrome — во всех четырёх таблицах шапка на 55 при полосе 56. Кадры `safari-bug-transform.png` и `safari-top-fix-3003.png` в черновиках сессии.
- **Перечитка правки Safari (QA) и слово владельца «Продолжай, замерь Chrome»:** QA предупредил, что анимацию `top` Chrome считает в основном потоке, а `transform` — вне его, и при быстром свайпе шапка в Chrome может отстать. Замер в Chrome не удался: снимок вкладки ждёт основной поток страницы и момента отставания не ловит (три попытки — колесо при заблокированном потоке и плавная прокрутка с нагрузкой 80–120 мс на кадр). Поэтому взята точная в обоих движках схема: по умолчанию `transform`, а в WebKit (`navigator.vendor` «Apple Computer, Inc.») директива ставит признак `rt-table--sticky-header-top`, и строки едут по `top`. Директива вычитает и `top`, и `transform`. Живая проверка: Safari на iPhone на той же прокрутке 3003 — шапка под полосой (кадр `safari-webkit-top-3003.png`); Chrome — признака нет, сдвиг в `transform`, во всех четырёх таблицах шапка на 55 при полосе 56. Исправлено и по остальным замечаниям QA: комментарии директивы и строки спецификации о движении и производительности, решение спецификации записано как увиденное, новый тест на вычитание сдвига уже сдвинутой шапки и тест признака WebKit.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/table/rt-table-sticky-header.scss` — правила липкой шапки вынесены из листа таблицы во второй лист компонента (`styleUrls`, как у вкладок и ленты сообщений): со второй анимацией для WebKit лист таблицы дошёл до 510 строк при пределе дерева 500, а собранные стили таблицы — до 10001 байт при бюджете листа компонента 9 кБ.
- **Проверка шага 4.4 заменена:** `grep -c "rt-table--sticky-header:not(.rt-table--cards)" projects/ui-kit-v2/src/lib/components/table/rt-table-sticky-header.scss` → >= 1 — правила липкой шапки ушли из листа таблицы во второй лист компонента `rt-table-sticky-header.scss`.
- **Перечитка смешанной схемы (QA):** исправлено — правило «Движение» спецификации называет оба пути (Blink — `transform` вне основного потока, WebKit — признак `rt-table--sticky-header-top` и `top`), привязка правила называет `WEBKIT_VENDOR` и кадры `rt-table-head-stick-top`; тест вычитания сдвига идёт для обоих движков, путь с `transform` разбирает матрицу заглушкой `DOMMatrixReadOnly` (без вычитания участок вышел бы 700 вместо 500). Открыто: быстрый свайп вниз в Safari посреди движения кадром не снят — инструмент симулятора снимает экран после остановки; после остановки шапка под полосой.
- **Последняя перечитка (QA):** `PLAN-DIFF … match`. Списано: заглушка `DOMMatrixReadOnly` снимается последней строкой теста, а не в `afterEach` — она мешает только после уже упавшей проверки того же теста, и первая ошибка называет причину; правка кода снова потребовала бы перечитки всей ветки.
- **Превышение:** новых файлов кода 5 при бюджете 2 — к истории и её компоненту добавился второй лист стилей `rt-table-sticky-header.scss`: без него лист таблицы выше предела длины и бюджета листа компонента.
- **Набор перед отправкой, первый прогон — красный, исправлено:** лист липкой шапки стоял без слоя `rt-kit.components` (`check-cascade-layer`); пять свойств участка были ни объявлены, ни ручками (`check-tokens-graph`) — теперь лист объявляет их нулями на `.rt-table--sticky-header`, запись атрибута в стиль таблицы их перебивает, запасные значения сняты; внутренние тени ячеек шли значением на месте (`check-tokens-styles`) — теперь это четыре свойства таблицы `--rt-table-head-cell-shadow` и соседние; полоса истории брала шаг толщины напрямую — теперь через своё свойство. Директива названа показанной в истории `StickyHeader` (`tools/kit-coverage-allowlist.json`). Пороги записаны заново: Angular Doctor +1 и +1 — компонент истории той же формы, что у остальных историй кита; вес кита 224979 → 225030 — порог ветки эпика не пересчитан после слияния main (там 224817), части набора не изменились. Пакет правил агента разложен заново (`agent-kit:sync`, двоичный файл вне истории). Сборка админки, `auth-example-admin` и `chat-talks-page` прошла с бюджетом 9 кБ. Живая проверка после переноса листа: Chrome — во всех четырёх таблицах шапка на 55 при полосе 56 на прокрутке 197–652, тени ячеек на месте; Safari на iPhone у конца первой таблицы — шапка под полосой (кадр `safari-second-sheet-end.png` в черновиках сессии).
- **Номера сценариев RT-4100 сменены:** SC-UKV-2255…2257 меню телефона и панели рейки совпали с номерами из main, которые ветка взяла слиянием; при слиянии ветки эпика проверка спецификаций упала. Номера перенесены на SC-UKV-2270…2272 в сценариях, привязках и названиях тестов; план относил это к ветке RT-4100, но она слита без правки.
- **Файл добавлен:** `apps/message-bus-admin-e2e/src/list-state-filter-sheet.narrow.spec.ts` — пришёл слиянием ветки эпика из задачи RT-4101 (#4173); эта ветка его не правит.
- **Файл добавлен:** `docs/specs/ui-kit-v2/sheet-header-cards/implementation.md` — пришёл слиянием ветки эпика из задачи RT-4101; эта ветка его не правит.
- **Файл добавлен:** `docs/specs/ui-kit-v2/sheet-header-cards/scenarios.md` — пришёл слиянием ветки эпика из задачи RT-4101; эта ветка его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/.storybook/__snapshots__/organisms-aside-asidesheet--unsaved-question.png` — пришёл слиянием ветки эпика из задачи RT-4101; эта ветка его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/.storybook/__snapshots__/organisms-aside-bottomsheet--header.png` — пришёл слиянием ветки эпика из задачи RT-4101; эта ветка его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/aside/rt-aside-sheet.styles.spec.ts` — пришёл слиянием ветки эпика из задачи RT-4101; эта ветка его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/bottom-sheet/confirm/rt-bottom-sheet-confirm.component.html` — пришёл слиянием ветки эпика из задачи RT-4101; эта ветка его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/bottom-sheet/confirm/rt-bottom-sheet-confirm.component.scss` — пришёл слиянием ветки эпика из задачи RT-4101; эта ветка его не правит.
- **Файл добавлен:** `docs/specs/ui-kit-v2/page-header-vertical/spec.md` — пришёл слиянием ветки эпика из задачи RT-4100 (#4169); эта ветка его не правит.
- **Файл добавлен:** `docs/specs/ui-kit-v2/page-header-vertical/implementation.md` — пришёл слиянием ветки эпика из задачи RT-4100; эта ветка сменила в нём номера сценариев на SC-UKV-2270…2272 (запись «Номера сценариев RT-4100 сменены»).
- **Файл добавлен:** `docs/specs/ui-kit-v2/page-header-vertical/scenarios.md` — пришёл слиянием ветки эпика из задачи RT-4100; эта ветка сменила в нём номера сценариев на SC-UKV-2270…2272.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/page-header/rail/rt-page-phone-menu.component.spec.ts` — пришёл слиянием ветки эпика из задачи RT-4100; эта ветка сменила номера сценариев в названиях тестов.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/page-header/rail/rt-page-rail.component.spec.ts` — пришёл слиянием ветки эпика из задачи RT-4100; эта ветка сменила номер сценария в названиях тестов.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/page-header/CONTEXT.md` — пришёл слиянием ветки эпика из задачи RT-4100; эта ветка его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/page-header/rail/rt-page-phone-menu.component.html` — пришёл слиянием ветки эпика из задачи RT-4100; эта ветка его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/page-header/rail/rt-page-phone-menu.component.scss` — пришёл слиянием ветки эпика из задачи RT-4100; эта ветка его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/page-header/rail/rt-page-phone-menu.component.ts` — пришёл слиянием ветки эпика из задачи RT-4100; эта ветка его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/page-header/rail/rt-page-rail.component.html` — пришёл слиянием ветки эпика из задачи RT-4100; эта ветка его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/page-header/rail/rt-page-rail.component.scss` — пришёл слиянием ветки эпика из задачи RT-4100; эта ветка его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/page-header/stories/component/test-page-header-vertical.data.ts` — пришёл слиянием ветки эпика из задачи RT-4100; эта ветка его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/page-header/stories/page-header-vertical.stories.ts` — пришёл слиянием ветки эпика из задачи RT-4100; эта ветка его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/.storybook/__snapshots__/molecules-navigation-pageheadervertical--panel-open--w768.png` — пришёл слиянием ветки эпика из задачи RT-4100; эта ветка его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/.storybook/__snapshots__/molecules-navigation-pageheadervertical--panel-open.png` — пришёл слиянием ветки эпика из задачи RT-4100; эта ветка его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/.storybook/__snapshots__/molecules-navigation-pageheadervertical--phone-menu--w768.png` — пришёл слиянием ветки эпика из задачи RT-4100; эта ветка его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/.storybook/__snapshots__/molecules-navigation-pageheadervertical--phone-menu-disabled--w768.png` — пришёл слиянием ветки эпика из задачи RT-4100; эта ветка его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/.storybook/__snapshots__/molecules-navigation-pageheadervertical--phone-menu-disabled.png` — пришёл слиянием ветки эпика из задачи RT-4100; эта ветка его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/.storybook/__snapshots__/molecules-navigation-pageheadervertical--phone-menu-nested--w768.png` — пришёл слиянием ветки эпика из задачи RT-4100; эта ветка его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/.storybook/__snapshots__/molecules-navigation-pageheadervertical--phone-menu-nested.png` — пришёл слиянием ветки эпика из задачи RT-4100; эта ветка его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/.storybook/__snapshots__/molecules-navigation-pageheadervertical--phone-menu.png` — пришёл слиянием ветки эпика из задачи RT-4100; эта ветка его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/.storybook/__snapshots__/molecules-navigation-pageheadervertical--tabs-panel-open--w768.png` — пришёл слиянием ветки эпика из задачи RT-4100; эта ветка его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/.storybook/__snapshots__/molecules-navigation-pageheadervertical--tabs-panel-open.png` — пришёл слиянием ветки эпика из задачи RT-4100; эта ветка его не правит.
- **Цена:** —
- **Отменено:** нет

## Текст для приложения

Правка приложения после выхода версии кита с липкой шапкой таблицы. Делает её владелец, кит её не вносит.

1. **Убрать своё правило над шапкой таблицы.** В стилях страниц со своей липкой шапкой снять правило,
   которое берёт `.cdk-header-cell:after` каждой ячейки шапки под линию снизу (`inset: auto 0 0`), и
   строку, которая снимает у ячейки шапки нижнюю рамку. Это правило и стирает тень закреплённой колонки
   в шапке.
2. **Убрать свою директиву липкой шапки.** Директива приложения, которая двигает шапку таблицы по
   прокрутке страницы и называет себя временной «пока липкая шапка не появится в самом ките», больше не
   нужна: удалить её и её вызовы из шаблонов.
3. **Поставить на таблицу атрибут кита.** На `rt-table` (или `table[rt-table]`) добавить
   `rtTableStickyHeader` и во вход `rtTableStickyHeaderUnder` передать полосу страницы, под которой
   шапка должна стоять: `<table rt-table rtTableStickyHeader [rtTableStickyHeaderUnder]="pageStrip" …>`,
   где `#pageStrip` — ссылка на липкую полосу заголовка страницы. Без входа шапка встаёт под верх окна.
   Директиву импортировать из `@rt-tools/ui-kit-v2` рядом с `RtTableComponent`.
4. **Поднять полосу страницы над шапкой.** Сдвинутые строки шапки кит ставит на слой `z-index: 2`;
   липкой полосе страницы нужен `z-index` выше 2 (например 3), иначе шапка таблицы ляжет поверх полосы
   на тот 1 px, на который кит заводит её под полосу.
5. **Проверить.** На телефоне прокрутить страницу вниз и таблицу вбок: шапка стоит под полосой, линии
   колонок на месте, тень закреплённой колонки идёт через шапку так же, как через строки.

## Sessions

### 2026-12-11

- The card's «money list» was a wrong retelling; the reviewer's screenshot shows the table header.
- Safari snapshot of the story: the header shadow pixels equal the first row's; with the
  application's rule added the header loses the shadow and the line, as on the reviewer's screen.

## Handover of the session

Put together by a hook before the compaction of the context (auto).

**Working tree:** /Users/sviatoslavkhutornoy/WebstormProjects/rt-tools
**Branch:** RT-4102-money-list-phone-shadows

### Where we stand at the minute of the compaction

- **State:** `разбор-кончился`
- **Stage:** 5 of 5 done; two review rounds closed, the epic branch merged in — the plan `72b213500656` is approved by the owner («Одобряю план RT-4102»)
- **Next step:** the push set on a clean copy, then the PR body, the take-apart commit, the push and
- **PR:** not open yet

The progress in full — `docs/tasks/RT-4102-money-list-phone-shadows/progress.md`; the plan lies next to it.

### Uncommitted

```
none
```

### Commits over the main branch

```
be8dbe45f docs(rt:ui-kit-v2): ход RT-4102 — последняя перечитка QA (RT-4102)
1fdca98b6 fix(rt:ui-kit-v2): липкая шапка после перечитки смешанной схемы (RT-4102)
196798d40 fix(rt:ui-kit-v2): липкая шапка — transform по умолчанию, top в WebKit (RT-4102)
b22ca25e8 fix(rt:ui-kit-v2): липкая шапка в Safari на iPhone не отстаёт от полосы (RT-4102)
2349f09b1 fix(rt:ui-kit-v2): липкая шапка после перечитки второго круга ревью (RT-4102)
072b3f797 docs(rt:ui-kit-v2): ход RT-4102 — файлы, пришедшие слиянием ветки эпика (RT-4102)
4b36bc607 docs: сняты просроченные записи архива (RT-4102)
e7585c17d fix(rt:ui-kit-v2): липкая шапка после второго круга ревью (RT-4102)
47babd7a9 Merge remote-tracking branch 'origin/RT-4089-phone-review-fixes' into RT-4102-money-list-phone-shadows
f37876c13 fix(rt:ui-kit-v2): липкая шапка после первого круга ревью (RT-4102)
… and 180 more
```

Written by a hook before the compaction of the context. Everything standing here is checked
against the tree: a handover retells what was written and describes the minute it was put together.
