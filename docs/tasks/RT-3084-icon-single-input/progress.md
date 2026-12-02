# Progress

## Where we stand

- **State:** `этапы-кончились`
- **Stage:** 3 of 3 — витрина, приложения и тексты
- **Done:** все три этапа: логика места значка, новые входы всех мест, токены значка поля, тесты мест и пометок, история одного глифа, перевод витрины и приложений, замеры, договорённость в силе, журнал и пороги
- **Next step:** второй круг ревью рядом с набором перед отправкой
- **PR:** not open yet

## Steps

- [x] 1.1 Написать `rtIconPlace`: новый вход побеждает, пустая строка по месту; SC-UKV-2116, SC-UKV-2118
- [x] 1.2 Рисовать рисунком кита 31 имя без знака в шрифте, пометить `name` у `rt-icon` устаревшим и написать тест мест иконки SC-UKV-2105, SC-UKV-2115, SC-UKV-2119, SC-UKV-2120
- [x] 2.1 Добавить в витрину историю четырёх полей с `iconLeft` под пресетами base и material и снять её эталоны до правки полей
- [x] 2.2 Добавить входы `glyph` у `rt-menu`, `rt-tag`, `rt-message`, `rt-notifications-bell`, `rtButton`, `rt-speed-menu`; `endGlyph` у `rt-tag`, `loadingGlyph` у `rtButton`, `chooseGlyph` у `rt-image-upload`; пометить старые входы и `icon` у `rt-icon-button`, `rt-empty-state`, `rt-tab`, `rt-menu-item`; написать SC-UKV-2117
- [x] 2.3 Добавить `prevGlyph`, `nextGlyph`, `onGlyph`, `offGlyph`, `fieldGlyph`, `emptyGlyph` у шести списков и чата, `closeGlyph` у панели действий, `emptyPreviewGlyphs` у ленты и чата с ассистентом
- [x] 2.4 Вынести входы иконок выбора из списка и динамического поля в базовый класс, добавить `invitationButtonGlyph` и `clearGlyph`; SC-UKV-2110
- [x] 2.5 Добавить `startGlyph` у пяти полей и `endGlyph` у `rt-input`, классы хоста от результата `rtIconPlace`; размер и цвет иконки четырёх полей — токены `--rt-field-icon-size` и `--rt-field-icon-color`; SC-UKV-2103, SC-UKV-2104, SC-UKV-2114, SC-UKV-2121
- [x] 2.6 Проверить пометку у каждого старого входа таблицы договорённости и действие нового входа у каждого места, `rtButton` включительно: SC-UKV-2106…2109
- [x] 3.1 Добавить историю «один глиф в разных местах» при двух стратегиях со своим эталоном, перевести истории витрины, описания компонентов и девять файлов приложений на новые входы, замерить в браузере SC-UKV-2112 и SC-UKV-2113 под base и material и записать числа в ход
- [x] 3.2 Влить договорённость в спеку значка, записать таблицу «старый вход → новый» и списки имён в журнал кита и README, вписать снятие 38 входов в карточку RT-3836 и план эпика, пересчитать пороги

## Decisions along the way

- **Рабочее дерево — эта копия, ветка от ветки эпика `RT-2863-ui-kit-v2-foundations`.** Affected stage of the plan: 1.
- **Начато до слияния RT-3746 по слову владельца «чего ждеш?»; кто вливается вторым, переносит правки общих компонентов.** Affected stage of the plan: 2.
- **`projects/ui-kit-v2/src/lib/components/icon/rt-icon-glyph.logic.ts` превышение: 86 строк вместо 70 — форматтер ставит каждое из 31 имени без знака в шрифте на свою строку, список держится рядом с правилом, которое его читает.** Affected stage of the plan: 1.
- **2026-12-02. Проверки шагов 2.1 и 3.1 заменены сверкой своих историй витрины; сверка всей витрины идёт отдельно, перед ревью и в наборе перед отправкой.** После правки `rt-icon` она снимает 1289 кадров за 13,5 минуты, а движок меряет шаг с пределом 540 с. Прогон до замены: 1289 из 1289 снимков совпали. Владелец выбрал: «Сузить две проверки (Recommended)»; правка плана после коммита движком отказана, замена записана строками ниже. Affected stage of the plan: 2, 3.
- **Проверка шага 2.1 заменена:** `ls projects/ui-kit-v2/.storybook/__snapshots__/molecules-forms-select--start-icon.png && node tools/visual-gate.mjs ui-kit-v2 'select-start-icon'` → exit 0 · слово владельца: «Сузить две проверки (Recommended)»
- **Проверка шага 3.1 заменена:** `grep -q "Замер SC-UKV-2112:" docs/tasks/RT-3084-icon-single-input/progress.md && ! grep -rqE '\b(icon|iconLeft|iconRight|emptyIcon|closeIcon|prevIcon|nextIcon|iconOn|iconOff|fieldIcon|iconEnd|chooseIcon|loadingIcon)=|\[(icon|iconLeft|emptyIcon|closeIcon|iconEnd)\]=' apps libs --include='*.html' && node tools/visual-gate.mjs ui-kit-v2 'icon-one-glyph'` → exit 0 · слово владельца: «Сузить две проверки (Recommended)»
- **Чтение своего устаревшего входа внутри компонента — точечное отключение `sonarjs/deprecation` с причиной: старый вход рисует до RT-3836, правило TypeScript дерева разрешает такое отключение.** Affected stage of the plan: 1.
- **`projects/ui-kit-v2/src/lib/components/aside/rt-aside.component.ts` outgoing 15 → 16, превышение: место значка решает общая функция `rtIconPlace` входа значка.** Новых циклов и импортов в обход входа нет. Affected stage of the plan: 2.
- **`projects/ui-kit-v2/src/lib/components/dynamic-selector/list/rt-dynamic-selector-list.component.ts` outgoing 8 → 9, превышение: место кнопки очистки решает `rtIconPlace`.** Affected stage of the plan: 2.
- **`projects/ui-kit-v2/src/lib/components/dynamic-selector/rt-dynamic-selector-icons.base.ts` outgoing 0 → 4, превышение: базовый класс берёт ещё умолчания настроек кита, план считал три связи.** Affected stage of the plan: 2.
- **`projects/ui-kit-v2/src/lib/components/dynamic-selector/rt-dynamic-selector-parts.model.ts` outgoing 3 → 4, превышение: модель частей несёт место кнопки очистки типом `IRtIconPlace`.** Affected stage of the plan: 2.
- **`projects/ui-kit-v2/src/lib/components/image-upload/rt-image-upload.component.ts` outgoing 11 → 12, превышение: место кнопки выбора решает `rtGlyphPlace`.** Affected stage of the plan: 2.
- **`projects/ui-kit-v2/src/lib/components/menu/rt-menu.component.ts` outgoing 7 → 8, превышение: место значка кнопки меню решает `rtIconPlace`.** Affected stage of the plan: 2.
- **`projects/ui-kit-v2/src/lib/components/pagination/rt-pagination.component.ts` outgoing 8 → 9, превышение: места стрелок решает `rtIconPlace`.** Affected stage of the plan: 2.
- **`projects/ui-kit-v2/src/lib/components/speed-menu/rt-speed-menu.component.ts` outgoing 7 → 8, превышение: место значка кнопки решает `rtGlyphPlace`.** Affected stage of the plan: 2.
- **`projects/ui-kit-v2/src/lib/components/table/rt-table.component.ts` outgoing 23 → 24, превышение: место значка пустой таблицы решает `rtIconPlace`.** Affected stage of the plan: 2.
- **`projects/ui-kit-v2/src/lib/components/tabs/rt-tab.directive.ts` outgoing 3 → 4, превышение: место значка пустой вкладки решает `rtIconPlace`.** Affected stage of the plan: 2.
- **Число новых файлов кода 9 вместо 7, превышение — это новых файлов кода на два больше: тест мест значка чатов и обёртка мест истории одного глифа.** `projects/ui-kit-v2/src/rich-editor/lib/components/chat/rt-chat-icon-places.spec.ts` — чат и чат с ассистентом лежат во входе редактора, и тест мест иконки кита их не подключает; тест в 494 строки `rt-ai-chat.component.spec.ts` их не вместил. `projects/ui-kit-v2/src/lib/components/icon/stories/component/test-icon-one-glyph-places.component.ts` — Angular Doctor не пускает три компонента в одном файле истории. Affected stage of the plan: 2, 3.
- **`projects/ui-kit-v2/src/lib/components/select/stories/select-start-icon.stories.ts` превышение: история четырёх полей с иконкой начала, которую план называет словами, а не путём.** Affected stage of the plan: 2.
- **`projects/ui-kit-v2/src/lib/components/icon/stories/icon-one-glyph.stories.ts` превышение: история «один глиф в разных местах», которую план называет словами, а не путём.** Affected stage of the plan: 3.
- **`projects/ui-kit-v2/src/lib/components/icon/stories/component/test-icon-one-glyph-places.component.ts` превышение: места истории одного глифа вынесены из файла истории по правилу одного компонента на файл.** Affected stage of the plan: 3.
- **Договорённость влита отдельным подразделом `docs/specs/ui-kit-v2/icon-single-input/`, а не в спеку значка `icon-material-names`.** Сценарии обеих вместе дают 584 строки при пределе 500. Префикс сценариев тот же, номера не менялись. Affected stage of the plan: 3.

## Sessions

### 2026-12-02

- RT-2882 влита в ветку эпика, RT-3084 взята: разбор, договорённость, план.
- Договорённость прочитана `spec-critic`: блокирующих 2, серьёзных 6, мелких 7. Взяты все: прежние входы-глифы и имена без пары рисуют как сейчас, пустая строка по месту, чаты в таблице, порядок настроек через умолчание старого входа, свойства иконки поля названы, минорная версия.
- План одобрен владельцем: «Одобряю план».
- План прочитан `goal-critic` и `product-strategist`: блокирующих 1, серьёзных 10, мелких 9. Взяты все: порядок сценариев поля после входа `startGlyph`, 31 имя без знака в шрифте (список знаков Material Symbols Outlined), токены поля в семантическом слое без сдвига подписи, классы хоста от нового входа, эталоны полей до правки, базовый класс вместо `hostDirectives`, предел `rt-ai-chat`, девять файлов приложений, истории витрины, перенос признака карточки в RT-3836.
- План после правок одобрен владельцем выбором: «Одобряю план RT-3084 (Recommended)».
- Этап 2 сверен: 5102 теста кита из 5102 зелёные, сверка витрины по ветке — 1289 снимков из 1289 совпали.
- Замер SC-UKV-2113: история «один глиф» витрины, стратегия `map-first`, без свойств поля значок начала у `rt-select`, `rt-multiselect`, `rt-autocomplete` и `rt-input-number` — 16×16 px, цвет rgb(103, 103, 103) (ступень `sm` = `--rt-size-4` 16px, `muted` = `--rt-neutral-600` #676767) под base и под material.
- Замер SC-UKV-2112: те же 4 поля с `--rt-field-icon-size: 24px` и `--rt-field-icon-color: rgb(200, 0, 100)` над полями — 24×24 px, цвет rgb(200, 0, 100) под base и под material; у `rt-select` со `startGlyph` метка `rt-select--with-icon-left` стоит в обеих половинах.
- Свойства, поставленные на корень страницы, до полей не доходят: каждая половина витрины объявляет набор токенов у себя. Приложение ставит их на корне, где набор объявлен один раз, или над полями.
- Первый круг ревью: `goal-critic` — «частично», `product-strategist` — «точка F достигнута», `qa-engineer`. Серьёзных 7, мелких 12.
- Взяты серьёзные: предупреждение пункта меню, описания компонентов на новых входах, исключения и смена вида под `font` в журнале и README, истории таблицы и загрузки картинки снова без значка, тесты мест смотрят в свой элемент и проверяют, что старого значка нет.
- Взяты мелкие: смена типа строки превью ленты в журнале, счёт 39 старых входов, тесты пустой строки у таблицы, пагинации и кнопки приглашения, два правила спеки уточнены, комментарий сообщения.
- Списаны: версия снятия в пометках вместо номера задачи — пишется при выпуске; скрипт перевода приложений — необязателен, перевод ручной описан в журнале; свойства значка поля, поставленные выше по дереву, — записаны в журнал.
- Сверка витрины после правок круга: 1290 снимков из 1290 совпали; тесты затронутых компонентов: 645 из 645.
- Второй круг: `review-path.mjs --round-two --serious 7` — нужен.
- Второй круг ревью: `goal-critic` — «частично», `product-strategist` — «точка F достигнута», `qa-engineer`. Серьёзных 3, мелких 9.
- Взяты: описания ещё 13 компонентов на новых входах с пометкой старых, ICONS.md по README, пустой старый `icon` у быстрого меню снова даёт кнопку без значка, тест кнопки приглашения теперь может упасть, список мест с незаданной пустой строкой в журнале и причина у быстрого меню в спеке.
- Списаны: тест `clearGlyph` у динамического поля в таблице мест — вход в общем базовом классе, место выбора из списка его проверяет; свойства значка поля на предке — записаны в журнал.
- Набор перед отправкой нашёл два красных: токен `--rt-field-icon-color` помечен общим для тем, порог веса кита переписан (+223 байта текста предупреждения пункта меню).

## Handover of the session

Put together by a hook before the compaction of the context (auto).

**Working tree:** /Users/olgakhutornaya/WebstormProjects/rt-tools
**Branch:** RT-3084-icon-single-input

### Where we stand at the minute of the compaction

- **State:** `этапы-кончились`
- **Stage:** 3 of 3 — витрина, приложения и тексты
- **Next step:** первый круг ревью: `qa-engineer`, `goal-critic`, `product-strategist`
- **PR:** not open yet

The progress in full — `docs/tasks/RT-3084-icon-single-input/progress.md`; the plan lies next to it.

### Uncommitted

```
 M ../../../../../../../../docs/plans/ui-kit-v2-foundations.md
 M ../../../../../../CHANGELOG.md
 M ../../../../../../README.md
 M ../../../badge/Overview.mdx
 M ../../../button/Overview.mdx
 M ../../../data-table/Overview.mdx
 M test-dynamic-selector-matrix.component.html
 M test-dynamic-selector.component.html
 M ../../../empty-state/Overview.mdx
 M ../../../expansion-panel/Overview.mdx
 M ../../../icon-button/Overview.mdx
 M ../../../icon/Overview.mdx
 M ../../../input/Overview.mdx
 M ../../../menu/Overview.mdx
 M ../../../menu/rt-menu-item.component.ts
 M ../../../speed-menu/Overview.mdx
 M ../../../tabs/Overview.mdx
 M ../../../thread-list/rt-thread-list.component.html
 M ../../../thread-list/rt-thread-list.model.ts
 M ../../../toggle-button-group/Overview.mdx
```

### Commits over the main branch

```
0302ae214 docs(rt:ui-kit-v2): задача RT-3872 о значках в данных в плане эпика (RT-3084)
af0f78e3c docs(rt:ui-kit-v2): этапы задачи об одном входе значка закончены (RT-3084)
70bdd7f69 docs(rt:ui-kit-v2): решения о связях и новых файлах в ходе задачи (RT-3084)
191d8fbeb docs(rt:ui-kit-v2): договорённость об одном входе значка в силе, журнал, README и пороги (RT-3084)
17074a0b8 feat(rt:ui-kit-v2): витрина, описания и приложения на новых входах значка, история одного глифа (RT-3084)
018934802 test(rt:ui-kit-v2): новый вход каждого места иконки и пометки старых входов (RT-3084)
f133c4edb feat(rt:ui-kit-v2): вход startGlyph у пяти полей, endGlyph у поля ввода и токены значка поля (RT-3084)
987143db3 feat(rt:ui-kit-v2): значки выбора из списка и динамического поля в общем базовом классе с новыми входами (RT-3084)
ee14958d4 feat(rt:ui-kit-v2): новые входы значков у страниц, переключателя, правки на месте, пустых состояний и ленты (RT-3084)
bef997158 feat(rt:ui-kit-v2): вход glyph у меню, тега, сообщения, колокольчика, кнопки, быстрого меню и загрузки (RT-3084)
0164dca3c docs(rt:ui-kit-v2): проверки шагов 2.1 и 3.1 заменены сверкой своих историй (RT-3084)
7411cbf65 test(rt:ui-kit-v2): история иконки начала четырёх полей и её эталон (RT-3084)
446f7b9ed feat(rt:ui-kit-v2): место иконки решает, какой вход рисует значок (RT-3084)
729b80a91 docs(rt:ui-kit-v2): ход задачи об одном входе иконки начат (RT-3084)
270b5f445 docs(rt:ui-kit-v2): план задачи об одном входе иконки (RT-3084)
3f17d0da1 docs(rt:ui-kit-v2): договорённость об одном входе иконки (RT-3084)
4be49cec1 docs(rt:ui-kit-v2): разбор задачи об одном входе иконки (RT-3084)
7b3d80519 Merge remote-tracking branch 'origin/main' into RT-2863-ui-kit-v2-foundations
0960d829c [RT-2882] Тесты полей выбора и бокового меню ищут элементы по qa-dataid и роли (#3841)
baa8f7e90 docs: папка задачи RT-2882 разобрана в запись архива (RT-2882)
```

Written by a hook before the compaction of the context. Everything standing here is checked
against the tree: a handover retells what was written and describes the minute it was put together.
