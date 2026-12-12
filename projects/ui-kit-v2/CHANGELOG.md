# [0.62.0](https://github.com/Eyhenij/rt-tools/compare/rt-ui-kit-v2%400.61.0...rt-ui-kit-v2%400.62.0) (2026-12-11)

- **RT-4140** Рабочий стол оператора на планшете и телефоне и карточка человека ([#4171](https://github.com/Eyhenij/rt-tools/pull/4171))

# [0.61.0](https://github.com/Eyhenij/rt-tools/compare/rt-ui-kit-v2%400.60.0...rt-ui-kit-v2%400.61.0) (2026-12-11)

- **RT-2880** флажок, переключатель, счётчик и радиокнопка показывают ошибку поля по входу choiceState ([#3833](https://github.com/Eyhenij/rt-tools/pull/3833))
- **RT-2882** Тесты полей выбора и бокового меню ищут элементы по qa-dataid и роли ([#3841](https://github.com/Eyhenij/rt-tools/pull/3841))
- **RT-2883** Общие типы кита не лежат в компонентах ([#3838](https://github.com/Eyhenij/rt-tools/pull/3838))
- **RT-3084** У каждого места значка кита один вход от glyph ([#4033](https://github.com/Eyhenij/rt-tools/pull/4033))
- **RT-3872** Значки в данных и в настройках кита задаются строкой ([#4060](https://github.com/Eyhenij/rt-tools/pull/4060))
- **RT-3933** Виджет чата, чат, список разговоров, рабочий стол и шапка телефона по макету ([#4146](https://github.com/Eyhenij/rt-tools/pull/4146))
- **RT-4034** Главная влита в эпик RT-2863 ([#4048](https://github.com/Eyhenij/rt-tools/pull/4048))
- **RT-4138** Виджет чата для вошедшего: вход из окна, плашка почты, своя кнопка и значок ([#4157](https://github.com/Eyhenij/rt-tools/pull/4157))

## [Unreleased]

### Features

- **rt:ui-kit-v2:** `rt-field` с входом `choiceState` показывает ошибку и звёздочку флажка, переключателя, счётчика и радиокнопки, а они краснеют; без входа поля не меняются (RT-2880)
- **rt:ui-kit-v2:** `RtFieldControl` — общая основа флажка, переключателя, счётчика и радиокнопки; отключение, касание и запись значения прежние. Наследник этих полей в приложении проверяет у себя занятые имена: `element`, `invalid`, `errors`, `required`, `control$`, `emitChange`, `markTouched`, `speaks`, `requiredValidator`, у радиокнопки ещё `unfit` (RT-2880)
- **rt:ui-kit-v2:** у каждого места значка есть вход-строка от `glyph`: главный значок — `glyph`, другое место — `<место>Glyph`, список — `<место>Glyphs`. Новый вход рисует по стратегии значка и побеждает старый вход своего места; без него компонент рисует прежнее, своё умолчание тоже. Таблица входов — в разделе устаревшего ниже (RT-3084)
- **rt:ui-kit-v2:** два исключения до RT-3836. У входов-глифов, которые были раньше, при обоих заданных входах побеждает имя кита: `glyph` у `rt-icon`, `rt-icon-button`, `rt-empty-state`, `[rtTab]`, `rt-menu-item` и `invitationGlyph` у выбора из списка. `glyph` у `rt-menu-item` рисует только имя кита, а имя Material даёт пункт без значка и предупреждение в консоли сборки разработчика (RT-3084)
- **rt:ui-kit-v2:** из `@rt-tools/ui-kit-v2/icon` вышли `rtIconPlace`, `rtGlyphPlace` и `IRtIconPlace` — правило места значка для своих компонентов приложения. У `IRtThreadList.PreviewRow` поле `icon` стало `IRtIcon.Name | null`, добавлено необязательное `glyph` (RT-3084)
- **rt:ui-kit-v2:** размер и цвет значка начала у `rt-select`, `rt-multiselect`, `rt-autocomplete` и `rt-input-number` задают свойства `--rt-field-icon-size` и `--rt-field-icon-color`; по умолчанию они равны ступени `sm` и приглушённому тону, вид прежний (RT-3084)
- **rt:ui-kit-v2:** у 32 строчных имён кита нет знака в шрифте Material, и по стратегии `font` такое имя теперь рисуется рисунком кита, а не буквами. Это `at`, `bell`, `bot`, `briefcase`, `building`, `burger`, `calendar`, `clock`, `clone`, `comments`, `desktop`, `enter`, `file`, `groupen`, `hashtag`, `heart`, `images`, `microsoft`, `paperclip`, `percentage`, `qrcode`, `reset`, `server`, `sitemap`, `spinner`, `stock`, `tags`, `telegram`, `ticket`, `unlock`, `users`, `video`. Другие 31 строчное имя знак имеют и по `font` рисуются лигатурой, как прежде. Это `bolt`, `book`, `box`, `camera`, `cloud`, `code`, `database`, `directions`, `filter`, `globe`, `help`, `image`, `inbox`, `info`, `link`, `list`, `lock`, `map`, `mobile`, `pause`, `phone`, `print`, `replay`, `reply`, `send`, `shield`, `stop`, `tablet`, `wallet`, `warning`, `wifi` (RT-3084)
- **rt:ui-kit-v2:** у каждого поля значка в данных и в настройках кита есть поле-строка рядом. Обычно это `glyph`; у даты сообщения чата — `dateGlyph`, у настроек выбора из списка — `invitationButtonGlyph` и `clearGlyph`. У настроек бокового меню рядом с `icons` стоит `glyphs`, у тоста рядом с токеном `RT_TOAST_SEVERITY_ICONS` — токен `RT_TOAST_SEVERITY_GLYPHS`. Строка побеждает старое поле и рисуется по стратегии значка, пустая снимает значок. Пункт без строки рисуется как прежде: данные, сохранённые приложением, после обновления выглядят так же. Таблица пар — в разделе устаревшего ниже (RT-3872)
- **rt:ui-kit-v2:** три исключения из стратегии значка для полей данных, до снятия старых полей. Боковое меню рисует строку как имя кита, а иное имя отдаёт своему шаблону меню или оставляет пункт без значка с предупреждением. Пункт меню (узкое меню `rt-page-bar`, вложенный список `rt-action-bar`) рисует строку только как имя кита, как `rt-menu-item` до RT-3836. Блоки ссылки и источников чата с ассистентом берут строку от модели, только если это имя кита или имя вида лигатуры Material; иную строку заменяет прежний значок блока. Ту же проверку для своих компонентов даёт `rtModelGlyph` из `@rt-tools/ui-kit-v2/icon`; строчное имя без дефиса, которого нет в шрифте, она пропускает, и шрифт напечатает его буквами (RT-3872)
- **rt:ui-kit-v2:** из `@rt-tools/ui-kit-v2/icon` вышли трубы `rtIconPlace` и `rtGlyphPlace` для шаблонов и тип `TRtIconBy<TOld>`. Пункт, чей значок был обязательным полем `icon`, теперь задаётся любым из двух полей. Это `IRtSectionNav.Item`, `IRtPageBar.Action` и `IRtServiceLogo.IconItem` с `TRtIconBy<IRtIcon.Name>`, а также `IRtSpeedMenu.Action`, `IRtWorkspaceDetails.Action` и `iconButton` пункта бокового меню с `TRtIconBy<string>`. Что это ломает — в разделе ломающих изменений ниже (RT-3872)
- **rt:ui-kit-v2:** настройки выбора из списка читаются в порядке: строка на входе, имя на входе, строка настроек, имя настроек. Строка настроек берётся, пока приложение не задало вход-имя: имя во входе, даже равное умолчанию, сильнее настроек, а `null` снимает значок (RT-3872)

### Code Refactoring

- **rt:ui-kit-v2:** общие типы кита лежат в `models` внутри `core`, модель `rt-data-table` — во входе `@rt-tools/ui-kit-v2/data-table-model`; прежние импорты работают. Новые имена: `TRtLabelCase`, `TRtTooltipPlacement` и `TRtDataTableLook` в корне и в `core`, шесть имён модели таблицы в `data-table` (RT-2883)
- **rt:ui-kit-v2:** новые `qa-dataid` в разметке; вид, классы и прежние имена не меняются. Выбор из списка: `select-label`, `select-readonly`, `select-option-label`, `select-toggle-space`, `select-clear-slot`, `select-clear-inline`. Выпадающий список: `dynamic-selector-foot`, `dynamic-selector-title`. Боковое меню: `side-menu-rail-title`, `side-menu-rail-icon`, `side-menu-panel-body`, `side-menu-sub-item-title`, `side-menu-sub-item-icon`, `side-menu-sub-item-match`. Кнопка-значок: `icon-button-indicator`. Правка на месте: `inline-edit-chip`, `inline-edit-middle`, `inline-edit-head`, `inline-edit-tail` (RT-2882)

### Deprecations

- **rt:ui-kit-v2:** `IRtDataTable`, `TRtDataTableFilters`, `ERtDataTableColumnType`, `ERtDataTableFilterType`, `ERtDataTableCellColor` и `RT_DATA_TABLE_PRESET_FROM_HOST` из `@rt-tools/ui-kit-v2/core` устарели: бери их из `@rt-tools/ui-kit-v2/data-table` или из корня пакета (RT-2883)
- **rt:ui-kit-v2:** старые входы значка устарели и снимаются задачей RT-3836, не раньше следующей минорной версии кита. Пустая строка на новом входе снимает значок там, где старый вход принимает `null`; у стрелок страниц, кнопки закрытия панели действий, кнопки очистки, кнопки меню, правки на месте, колокольчика, быстрого меню и заглушки чата она считается незаданной. Скрипт `migrations/rename-icon-names.mjs` входы не переписывает (RT-3084)
- **rt:ui-kit-v2:** по стратегии `map-first` переход со старого входа на новый вид не меняет: глиф, равный имени кита, рисуется рисунком кита. По `font` имя кита, совпавшее с лигатурой (`check`, `close`, `search`, `history`, `home` и другие), после перехода рисуется шрифтом Material. Умолчания мест остаются рисунками кита до RT-3836 (RT-3084)
- **rt:ui-kit-v2:** значок начала поля берёт размер и тон из `--rt-field-icon-size` и `--rt-field-icon-color`. Свойства `--rt-icon-step-sm` и `--rt-icon-color-muted`, заданные на предке поля, до этого значка больше не доходят (RT-3084)

| Компонент                                                                                        | Старый вход            | Новый вход               |
| ------------------------------------------------------------------------------------------------ | ---------------------- | ------------------------ |
| `rt-icon`                                                                                        | `name`                 | `glyph`                  |
| `rt-icon-button`, `rt-empty-state`, `[rtTab]`, `rt-menu-item`                                    | `icon`                 | `glyph`                  |
| `rt-menu`, `rt-tag`, `rt-message`, `rt-notifications-bell`, `rt-kbd`                             | `icon`                 | `glyph`                  |
| `[rtButton]`, `rt-speed-menu`                                                                    | `icon`                 | `glyph`                  |
| `[rtButton]`                                                                                     | `loadingIcon`          | `loadingGlyph`           |
| `rt-image-upload`                                                                                | `chooseIcon`           | `chooseGlyph`            |
| `rt-tag`                                                                                         | `iconEnd`              | `endGlyph`               |
| `rt-input`, `rt-select`, `rt-multiselect`, `rt-autocomplete`, `rt-input-number`                  | `iconLeft`             | `startGlyph`             |
| `rt-input`                                                                                       | `iconRight`            | `endGlyph`               |
| `rt-pagination`                                                                                  | `prevIcon`, `nextIcon` | `prevGlyph`, `nextGlyph` |
| `rt-toggle-switch`                                                                               | `iconOn`, `iconOff`    | `onGlyph`, `offGlyph`    |
| `rt-inline-edit`                                                                                 | `fieldIcon`            | `fieldGlyph`             |
| `[rtTab]`, `rt-table`, `rt-tree`, `rt-draggable-tree`, `rt-tree-selector`, `rt-aside`, `rt-chat` | `emptyIcon`            | `emptyGlyph`             |
| `rt-action-bar`, `rt-action-bar-holder`                                                          | `closeIcon`            | `closeGlyph`             |
| `rt-dynamic-selector`, `rt-dynamic-input`                                                        | `invitationIcon`       | `invitationGlyph`        |
| `rt-dynamic-selector`, `rt-dynamic-input`                                                        | `invitationButtonIcon` | `invitationButtonGlyph`  |
| `rt-dynamic-selector`, `rt-dynamic-input`                                                        | `clearIcon`            | `clearGlyph`             |
| `rt-thread-list`, `rt-ai-chat`                                                                   | `emptyPreviewIcons`    | `emptyPreviewGlyphs`     |

- **rt:ui-kit-v2:** старые поля значка в данных и настройках кита устарели. Они снимаются не раньше следующей минорной версии после выпуска, в котором вышла RT-3872. Скрипт `migrations/rename-icon-names.mjs` поля не переписывает (RT-3872)
- **rt:ui-kit-v2:** у `rt-action-bar` и `rt-toggle-button-group` при обоих заданных полях пункта теперь рисуется `glyph`, а не `icon`: одно правило для всех полей данных. Вид меняется только у пункта, где заданы оба поля; пустой `glyph` при заданном `icon` снимает значок (RT-3872)

| Данные или настройка                                                   | Старое поле                         | Поле-строка                           |
| ---------------------------------------------------------------------- | ----------------------------------- | ------------------------------------- |
| `IRtSectionNav.Item`, `IRtPageBar.Action`, `IRtServiceLogo.IconItem`   | `icon`                              | `glyph`                               |
| `IRtSpeedMenu.Action`, `IRtWorkspaceDetails.Action`                    | `icon`                              | `glyph`                               |
| `IRtSideMenu.Item` и его `iconButton`                                  | `icon`                              | `glyph`                               |
| `IRtSplitButton.MenuItem`, `IRtPageHeader.Item`, `IRtPageHeader.Group` | `icon`                              | `glyph`                               |
| `IRtActionBar.Action`, `IRtToggleButtonGroup.Option`                   | `icon`                              | `glyph` (был, теперь сильнее)         |
| `IRtFilterControl.Option`, `IRtAsideHeader.Badge`                      | `icon`                              | `glyph`                               |
| `IRtToaster.Toast`, `INotification.Payload`                            | `icon`                              | `glyph`                               |
| `IRtChat.Message`                                                      | `dateIcon`                          | `dateGlyph`                           |
| `IRtAiChat.LinkBlock`, `IRtAiChat.SourceItem`, схемы этих блоков       | `icon`                              | `glyph`                               |
| токен значков severity тоста                                           | `RT_TOAST_SEVERITY_ICONS`           | `RT_TOAST_SEVERITY_GLYPHS`            |
| `IRtSideMenuSettingsConfig`                                            | `icons`                             | `glyphs`                              |
| `IRtKitConfig.DynamicSelector`                                         | `invitationButtonIcon`, `clearIcon` | `invitationButtonGlyph`, `clearGlyph` |

### BREAKING CHANGES

- **rt:ui-kit-v2:** `IRtSectionNav.Item`, `IRtPageBar.Action`, `IRtServiceLogo.IconItem`, `IRtSpeedMenu.Action`, `IRtWorkspaceDetails.Action` и `iconButton` пункта бокового меню стали типами-объединениями `TRtIconBy`. Интерфейс приложения не может их расширить, а класс — реализовать: `interface X extends IRtSectionNav.Item` и `class X implements IRtPageBar.Action` перестают собираться, слияние объявлений тоже. Замена: `type X = IRtSectionNav.Item & { … }` (RT-3872)
- **rt:ui-kit-v2:** у этих шести пунктов чтение `item.icon` даёт прежний тип поля или `undefined`. Код, который кладёт его в переменную типа имени без проверки, перестаёт собираться: проверьте `undefined` или читайте `glyph`. Данные, сохранённые приложением, это не трогает (RT-3872)

# [0.60.0](https://github.com/Eyhenij/rt-tools/compare/rt-ui-kit-v2%400.59.0...rt-ui-kit-v2%400.60.0) (2026-12-09)

- **RT-3916** Цитата в репликах чата и одна линия шапок списка и разговора ([#3927](https://github.com/Eyhenij/rt-tools/pull/3927))

# [0.59.0](https://github.com/Eyhenij/rt-tools/compare/rt-ui-kit-v2%400.58.0...rt-ui-kit-v2%400.59.0) (2026-12-04)

### Bug Fixes

- **rt:ui-kit-v2:** «⋮» своей шапки, inert второго экрана, имя диалога, план эпика — после первого круга ревью (RT-3747) ([da24839](https://github.com/Eyhenij/rt-tools/commit/da24839c3ef204c4e96cd60ec57af1bea3a9ce1d))
- **rt:ui-kit-v2:** «Удалить» остаётся в ряду шапки, тексты о шторках после первого круга ревью (RT-3893) ([11126c8](https://github.com/Eyhenij/rt-tools/commit/11126c8c89cd684629589cacc4304f3c03e0649c))
- **rt:ui-kit-v2:** асайд-шторка — второй экран после «Да», признаки вопроса на кнопке, возврат кнопки без соседа, после второго круга ревью (RT-3749) ([d130ea4](https://github.com/Eyhenij/rt-tools/commit/d130ea425d2165b1bfe0580b06bd8820272641f7))
- **rt:ui-kit-v2:** асайд-шторка — порядок подвала, второй экран под вопросом, снимки отборов, после первого круга ревью (RT-3749) ([d201d5f](https://github.com/Eyhenij/rt-tools/commit/d201d5f19ea97186af2dc46585af2789efa27fa4))
- **rt:ui-kit-v2:** в шторке даты и времени внизу одна линия — над справкой, без линии над «Сегодня» и «Сейчас» (RT-3748) ([67b6699](https://github.com/Eyhenij/rt-tools/commit/67b66994a188aa97089b319925d1061f5e30631e))
- **rt:ui-kit-v2:** вход moreTemplate, второй экран со сменой шаблона, «⋮» своей шапки в витрине — после второго круга ревью (RT-3747) ([8c64e5f](https://github.com/Eyhenij/rt-tools/commit/8c64e5f0533b443da9b87cedbc50ee96bf2f4adc))
- **rt:ui-kit-v2:** выключенная палитра не пишет цвет из открытой шторки, номера сценариев эпика без повторов (RT-3912) ([5a53c87](https://github.com/Eyhenij/rt-tools/commit/5a53c8792d3abfa2fbe24ffd0c2f2a7f4e5303d5))
- **rt:ui-kit-v2:** запись отборов у кнопки по новым значениям полей, после второго круга ревью (RT-3766) ([014ef52](https://github.com/Eyhenij/rt-tools/commit/014ef525ebba52e748c1c254029609445458db5f))
- **rt:ui-kit-v2:** клавиша Escape поля не закрывает панель вокруг, выключенные поля не пишут — после первого круга ревью (RT-3900) ([8efc366](https://github.com/Eyhenij/rt-tools/commit/8efc3668c78a656de4ed3419cf9be9e67da6b109))
- **rt:ui-kit-v2:** меню в шапке асайда-шторки серым кругом, «Удалить» крайняя справа (RT-3893) ([e754f1d](https://github.com/Eyhenij/rt-tools/commit/e754f1de1a09d91b7f24384fb1d58aa7ea2b67e8))
- **rt:ui-kit-v2:** новый узел колонки заголовка держит фокус в шторке — после второго круга ревью (RT-3900) ([2e32e78](https://github.com/Eyhenij/rt-tools/commit/2e32e787fc4eb794a36b6686887edc801a2c47ee))
- **rt:ui-kit-v2:** номера сценариев эпика не спорят с открытым PR — после первого круга ревью (RT-3912) ([c046014](https://github.com/Eyhenij/rt-tools/commit/c046014c8b93de849cf59b54e91cad6dc585e7af))
- **rt:ui-kit-v2:** одна запись у кнопки на правку, уехавшая шторка не заводит отметок, после первого круга ревью (RT-3766) ([588d1f2](https://github.com/Eyhenij/rt-tools/commit/588d1f23a16731e348508b8f415bd923fc3a792d))
- **rt:ui-kit-v2:** описание истории времени в шторке после второго круга ревью (RT-3808) ([c86951b](https://github.com/Eyhenij/rt-tools/commit/c86951b8e535c59d89ca4a4ed30abac88a8f337f))
- **rt:ui-kit-v2:** оценка ответа в режиме чтения без доступа после второго круга ревью (RT-3918) ([1183e00](https://github.com/Eyhenij/rt-tools/commit/1183e00d72b682299f659984e1607db7e5b93199))
- **rt:ui-kit-v2:** панель держит смену списка кнопок, Escape поля спрашивает о неприменённом (RT-3900) ([4deb41b](https://github.com/Eyhenij/rt-tools/commit/4deb41bff1724bf0bba8ffb7617e8a8b3e369c1d))
- **rt:ui-kit-v2:** панель периода в низком окне с полем посередине строки, фокус через календарь после первого круга ревью (RT-3813) ([d870cb5](https://github.com/Eyhenij/rt-tools/commit/d870cb504b78cef4a66755d5b920732a4864511b))
- **rt:ui-kit-v2:** поддомен спеки «⋮», покрытие витрины rtSheetMore, формы на сигналах в истории (RT-3747) ([ebd10cc](https://github.com/Eyhenij/rt-tools/commit/ebd10cc60d3ecbf3d7285f4a1e8161a5e22b5301))
- **rt:ui-kit-v2:** порядок двух опасных кнопок шапки после смены списка, комментарии о шторках после второго круга ревью (RT-3893) ([b19e3d1](https://github.com/Eyhenij/rt-tools/commit/b19e3d1a142e22b4dc809f10a145d3ae1d2be2ef))
- **rt:ui-kit-v2:** сборка кита — сброс своей шапки шторки поповера передаётся без null, порог веса кита пересчитан (RT-3748) ([1e097e3](https://github.com/Eyhenij/rt-tools/commit/1e097e33641a7e7f2a8fecde13e75bc2b9f12b74))
- **rt:ui-kit-v2:** своё «Ещё» асайда на втором экране — с полями 20 по бокам, как кнопки под ним (RT-3749) ([21d230c](https://github.com/Eyhenij/rt-tools/commit/21d230cda03d969907b5e8c95e87b6a29f3714ee))
- **rt:ui-kit-v2:** тексты и окно снимков историй шторки после первого круга ревью (RT-3808) ([584ab50](https://github.com/Eyhenij/rt-tools/commit/584ab504a01dd870cf95ee43d10760344e395e28))
- **rt:ui-kit-v2:** тесты вида места для размера значка и чужого хозяина после второго круга ревью (RT-3810) ([05b14d5](https://github.com/Eyhenij/rt-tools/commit/05b14d5b226ba9f4e4345b966c1ef4b2b31ec598))
- **rt:ui-kit-v2:** фокус и обзор rt-ai-chat после первого круга ревью (RT-3918) ([36b5d9d](https://github.com/Eyhenij/rt-tools/commit/36b5d9dae7bd4d915c9277f332e86df12a76c2c4))
- **rt:ui-kit-v2:** фокус панели периода на начале периода и в границах, стили обёртки в слое после второго круга ревью (RT-3813) ([98e5b6d](https://github.com/Eyhenij/rt-tools/commit/98e5b6d17b90336b942b4412308c6a7c1f034599))
- **rt:ui-kit-v2:** шапка трогает вид только своего слота, вид места перекрывает размер значка, после первого круга ревью (RT-3810) ([97a791a](https://github.com/Eyhenij/rt-tools/commit/97a791a81f67d0e4b52deda451bdff2a04cbdc69))
- **rt:ui-kit-v2:** шторки полей — Escape автодополнения спрашивает, тот же день не пишет, отметка строками видна, после первого круга ревью (RT-3748) ([8df3672](https://github.com/Eyhenij/rt-tools/commit/8df36725d0e9daf7e016a99632ced6c32a1b0c1b))
- **rt:ui-kit-v2:** шторки полей — кнопка при загрузке, текст даты на прежнем значении, фон строки, после второго круга ревью (RT-3748) ([76f5c1e](https://github.com/Eyhenij/rt-tools/commit/76f5c1eec24d152837eba779c4310fb8445c6988))
- **rt:ui-kit-v2:** ящики историй шторки шириной 375, как кадры макета (RT-3808) ([b097a30](https://github.com/Eyhenij/rt-tools/commit/b097a309d83c03cccf82666a4eb9b9a9dbda4288))

### Features

- **rt:message-bus:** раздел чата на телефоне сужает список состоянием по «Применить», отказ чтения с повтором (RT-3766) ([4248d10](https://github.com/Eyhenij/rt-tools/commit/4248d102f265f1685897f630ddb09d64868a5515))
- **rt:ui-kit-v2:** «Удалить» крайняя справа в шапке шторки — история, снимок, спека (RT-3747) ([f2562ef](https://github.com/Eyhenij/rt-tools/commit/f2562ef576aa10394f5a7d0865004ebbb049818f))
- **rt:ui-kit-v2:** select в шторке отмечает касанием, «Применить» в подвале пишет (RT-3748) ([83a1fb3](https://github.com/Eyhenij/rt-tools/commit/83a1fb3e8ee8a91e2b2bca3b50e8f4865f16acec))
- **rt:ui-kit-v2:** автодополнение в шторке отмечает подсказку, «Применить» пишет (RT-3748) ([a2641c0](https://github.com/Eyhenij/rt-tools/commit/a2641c0c15e28752376dd06be84b4acf684b0104))
- **rt:ui-kit-v2:** асайд в шторке — «Сохранить» в подвале, значки в шапке, кнопки без значка за «⋮» (RT-3749) ([d92cec1](https://github.com/Eyhenij/rt-tools/commit/d92cec174e020fef77dbd560fffff668a6248bbf))
- **rt:ui-kit-v2:** витрина асайда-шторки — «⋮», второй экран, переполненная шапка, своё «Ещё», кнопка в подвале (RT-3749) ([fd9bd36](https://github.com/Eyhenij/rt-tools/commit/fd9bd3658a84b68d1ffb0750916ed12ee5a0346d))
- **rt:ui-kit-v2:** витрина показывает шапку шторки с меню и «Удалить», тексты о шторках по новой раскладке (RT-3893) ([622e77c](https://github.com/Eyhenij/rt-tools/commit/622e77cd0ef4ef7a40663c4223ba338ddd8ad2bd))
- **rt:ui-kit-v2:** время в шторке — над «Готово», отборы страницы — справка приложения над «Применить» (RT-3748) ([6241d87](https://github.com/Eyhenij/rt-tools/commit/6241d87e2b29f58db7520ec54c480fec0896f041))
- **rt:ui-kit-v2:** выбор нескольких в шторке отмечает до «Готово», сброс — значок шапки (RT-3748) ([16601d2](https://github.com/Eyhenij/rt-tools/commit/16601d2bf39e5a0c50dac22bbdb1ccc9243f022d))
- **rt:ui-kit-v2:** дата, время и период в шторке — кнопка и справка в подвале, сброс периода значком шапки (RT-3748) ([c5e0417](https://github.com/Eyhenij/rt-tools/commit/c5e0417a2c63539f79860c05d87ebf098cc9a5a4))
- **rt:ui-kit-v2:** динамический выбор в шторке — «Применить» на всю ширину подвала, «Выбрано: N» над ней (RT-3748) ([2f65640](https://github.com/Eyhenij/rt-tools/commit/2f656408fc494625ae0f6ebb0258bdb7b47cae8e))
- **rt:ui-kit-v2:** дополнительное шторки за «⋮» вторым экраном — директива rtSheetMore, подпись bottomSheetMore (RT-3747) ([30b247c](https://github.com/Eyhenij/rt-tools/commit/30b247cfe129897b25386111b110e9e8fa7b94ba))
- **rt:ui-kit-v2:** значки панели в шапке асайда-шторки получают вид «×» (RT-3810) ([21e3e16](https://github.com/Eyhenij/rt-tools/commit/21e3e160b3c037e13919914124c0d58c41e3d940))
- **rt:ui-kit-v2:** истории «нет доступа» rt-ai-chat и сверка с кадрами (RT-3918) ([5115d88](https://github.com/Eyhenij/rt-tools/commit/5115d88ccd0353dbfb509dbd2ab9d7603b715c0a))
- **rt:ui-kit-v2:** истории «Шапка» и «Подвал» шторки по новой раскладке, макеты всех шторок одобрены (RT-3747) ([df39c10](https://github.com/Eyhenij/rt-tools/commit/df39c100bbb49d223157417503964bc11bccdd56))
- **rt:ui-kit-v2:** истории шторки «Главное действие в подвале» и «Значки в шапке», сверка с макетом 42 из 42 (RT-3747) ([c9ef3ee](https://github.com/Eyhenij/rt-tools/commit/c9ef3ee354e43481160fafa1643d44fb31ff880d))
- **rt:ui-kit-v2:** истории шторки панели даты и периода — подвал как у полей (RT-3808) ([85e0dfa](https://github.com/Eyhenij/rt-tools/commit/85e0dfa4d64e33f5a37b4b52b0a096b3c8319861))
- **rt:ui-kit-v2:** кнопка в месте «только значок» — круг вида «×», подпись становится именем (RT-3749) ([7ab0f06](https://github.com/Eyhenij/rt-tools/commit/7ab0f06c219abd84a479ddef609b84c137549551))
- **rt:ui-kit-v2:** места главного действия и справки в подвале шторки, кнопки-значки в шапке (RT-3747) ([b734e51](https://github.com/Eyhenij/rt-tools/commit/b734e519f7e423f1c95807530176a28ae342ff1e))
- **rt:ui-kit-v2:** отборы полосы в шторке — «Сбросить» значком сброса в шапке, «Применить» в подвале (RT-3749) ([1e85b26](https://github.com/Eyhenij/rt-tools/commit/1e85b26a292934189e3ec2a52ba0cec89a599333))
- **rt:ui-kit-v2:** отборы страницы в шторке — «Применить» в подвале, сброс значком, отборы второго экрана за «⋮» (RT-3748) ([ed49861](https://github.com/Eyhenij/rt-tools/commit/ed49861842b244fb05bdc4fcba93b8995920aa8a))
- **rt:ui-kit-v2:** панель периода показывает один месяц по входу single (RT-3813) ([98aa209](https://github.com/Eyhenij/rt-tools/commit/98aa209281099871e26f3aeacf816ada67e13dc1))
- **rt:ui-kit-v2:** панель периода ужимается в низком окне и держит фокус, история с полями правее (RT-3813) ([d0f2f16](https://github.com/Eyhenij/rt-tools/commit/d0f2f16eda2390e553ffc69a8a2cfac6a634e3e3))
- **rt:ui-kit-v2:** поле периода держит панель в окне, один месяц уже 860, шторка до 600 (RT-3813) ([4adef59](https://github.com/Eyhenij/rt-tools/commit/4adef59fc7149fd7af8df33ddcc044aef5ed7d27))
- **rt:ui-kit-v2:** правило вида значков панели в шапке асайда-шторки, снимки и порог веса (RT-3810) ([9c8b074](https://github.com/Eyhenij/rt-tools/commit/9c8b074a456be97faf0da267d60b7a9af91ea9ab))
- **rt:ui-kit-v2:** раскладка кнопок подвала асайда по местам шторки (RT-3749) ([874457e](https://github.com/Eyhenij/rt-tools/commit/874457e5cbee87798e64feb237758c051aa932c5))
- **rt:ui-kit-v2:** свой цвет в шторке — «Применить» в подвале, без «Отмена», с вопросом (RT-3748) ([4344155](https://github.com/Eyhenij/rt-tools/commit/4344155c620d2ab867676f97e7b90a486f043e6f))
- **rt:ui-kit-v2:** состояние «нет доступа» у rt-ai-chat (RT-3918) ([9c49fdf](https://github.com/Eyhenij/rt-tools/commit/9c49fdf3804e4c4469c8aa0865c512a6e2c9bd16))
- **rt:ui-kit-v2:** фильтр колонки в шторке отмечает вид сравнения, «Применить» пишет (RT-3748) ([38e215a](https://github.com/Eyhenij/rt-tools/commit/38e215a34d1c4caa889242d548472386d3017977))
- **rt:ui-kit-v2:** шторка отборов списка переписок — «Применить» в подвале, «Сбросить» значком в шапке (RT-3766) ([b7c25b3](https://github.com/Eyhenij/rt-tools/commit/b7c25b3eeb5bb8e532ded3c9b5168c8cc429e259))
- **rt:ui-kit-v2:** шторка отборов списка переписок по кадру — поля по отступу шторки, черта под шапкой, живая история (RT-3766) ([e3cb512](https://github.com/Eyhenij/rt-tools/commit/e3cb51252fb0c2c455bbdd3b2b85a83bd9f55b9a))
- **rt:ui-kit-v2:** шторка панели выбора — главное действие, справка и «Ещё» в местах подвала и шапки (RT-3748) ([a2529dd](https://github.com/Eyhenij/rt-tools/commit/a2529dd5425a82a399d0d60a503d5d0a4dd8fda4))

### BREAKING CHANGES

- **rt:ui-kit-v2:** шторка отборов rt-thread-list на телефоне у всех потребителей по умолчанию
  отмечает, а не пишет: приложение, чьи поля отборов пишут в список сразу, переносит запись на выход
  filtersApply, а возврат полей к применённым отборам — на выход filtersDiscard; сброс полей — на
  filtersReset. Входа, возвращающего прежнюю шторку, нет.

# [0.58.0](https://github.com/Eyhenij/rt-tools/compare/rt-ui-kit-v2%400.57.0...rt-ui-kit-v2%400.58.0) (2026-12-04)

### Bug Fixes

- **rt:ui-kit-v2:** виджет чата проходит набор перед пушем (RT-3901) ([5261cce](https://github.com/Eyhenij/rt-tools/commit/5261cce926e338700c27d033921f2cff788275b2))
- **rt:ui-kit-v2:** виджет чата сверен с макетом — шапка 72, окно во весь экран по краям, счётчик на круге (RT-3901) ([63fff1d](https://github.com/Eyhenij/rt-tools/commit/63fff1dd74f556730ba273b3306945a3e009d925))
- **rt:ui-kit-v2:** звёздочки полей формы, ловушка фокуса и Escape на хосте после второго круга ревью (RT-3901) ([bdc5047](https://github.com/Eyhenij/rt-tools/commit/bdc50476781c9aa02d40d7162c352d197d10633b))
- **rt:ui-kit-v2:** сценарии виджета чата на свободных номерах SC-UKV-2131…2138 (RT-3901) ([c6a1e5a](https://github.com/Eyhenij/rt-tools/commit/c6a1e5a5358cc71a8388cdb299757d54ba530123))
- **rt:ui-kit-v2:** фокус и Escape у окна виджета, одно правило почты после первого круга ревью (RT-3901) ([d3092b2](https://github.com/Eyhenij/rt-tools/commit/d3092b2c9f9b2287087efad62011a748c727b9db))

### Features

- **rt:ui-kit-v2:** виджет чата поддержки rt-chat-widget (RT-3901) ([adbf62e](https://github.com/Eyhenij/rt-tools/commit/adbf62e73f8610d84aa8e0a2312fad06042e6f95))
- **rt:ui-kit-v2:** витрина виджета чата — все состояния на 1440, 768 и 375 (RT-3901) ([a440b69](https://github.com/Eyhenij/rt-tools/commit/a440b693121734cb573ba93a2074177cc3c3fbee))
- **rt:ui-kit-v2:** переписка виджета сверена с макетом — время без даты, числа 266 из 266 (RT-3901) ([55e73b5](https://github.com/Eyhenij/rt-tools/commit/55e73b585f59dd939581e799023247409422cdaa))
- **rt:ui-kit-v2:** поле ответа мессенджера при обычных пузырях чата, виджет на нём (RT-3901) ([10870d3](https://github.com/Eyhenij/rt-tools/commit/10870d396eb3fdd6f8bfbae6b1c3379e5f9412d5))

# [0.57.0](https://github.com/Eyhenij/rt-tools/compare/rt-ui-kit-v2%400.56.0...rt-ui-kit-v2%400.57.0) (2026-12-04)

### Bug Fixes

- **rt:ui-kit-v2:** вход icon у rt-kbd принимает имя значка кита (RT-3894) ([85984a1](https://github.com/Eyhenij/rt-tools/commit/85984a11241de28707ee7678c70b6038004b24d1))
- **rt:ui-kit-v2:** знаки клавиш, страница стенда и проверки набора после третьего круга ревью (RT-3894) ([3185eee](https://github.com/Eyhenij/rt-tools/commit/3185eee275c53496bfd0578f77eb7d95aec23c13))
- **rt:ui-kit-v2:** значок часов очереди — text/primary, как в кадрах; наведение строки в снимке (RT-3894) ([e07e122](https://github.com/Eyhenij/rt-tools/commit/e07e1227b37aaed3665bd40e1b07d8370d62aff4))
- **rt:ui-kit-v2:** очередь, строка сбоя и рост поля после первого круга ревью (RT-3894) ([681446f](https://github.com/Eyhenij/rt-tools/commit/681446fac7b7320d5bdb591e58a718bdb16a9d89))
- **rt:ui-kit-v2:** поле fixed, полоса очереди и якоря сквозных тестов после второго круга ревью (RT-3894) ([ddfb822](https://github.com/Eyhenij/rt-tools/commit/ddfb822a939b2c3aed0b5d45973328fe170dcfc9))
- **rt:ui-kit-v2:** полосу очереди обрезает рамка поля, а не своё скругление (RT-3894) ([1b88bd7](https://github.com/Eyhenij/rt-tools/commit/1b88bd77cffd2a187f99fe1d3634074173386144))

### Features

- **rt:ui-kit-v2:** знаки клавиш в кнопках правки очереди, компонент rt-kbd и значок enter (RT-3894) ([4fe01a3](https://github.com/Eyhenij/rt-tools/commit/4fe01a37bb2051ac97efe42b0455e2f198b07f2c))
- **rt:ui-kit-v2:** истории очереди, сбоя под вопросом и роста поля, строка сбоя своим компонентом (RT-3894) ([0a8f310](https://github.com/Eyhenij/rt-tools/commit/0a8f3101b5f9a6dc19d801dfc81dc79186ab7eb5))
- **rt:ui-kit-v2:** очередь вопросов, сбой под вопросом и рост поля по тексту (RT-3894) ([78456c6](https://github.com/Eyhenij/rt-tools/commit/78456c6e52e782203c3ba6b0658e9d68bf0eed99))

# [0.56.0](https://github.com/Eyhenij/rt-tools/compare/rt-ui-kit-v2%400.55.1...rt-ui-kit-v2%400.56.0) (2026-12-01)

### Bug Fixes

- **rt:ui-kit-v2:** боковое меню не затирает непрочитанную запись после второго круга ревью (RT-2881) ([1c6e227](https://github.com/Eyhenij/rt-tools/commit/1c6e2272165869a598454e0d94d051e49db233b0))
- **rt:ui-kit-v2:** объявление хранилища, порог веса и запись об одобрении после набора проверок (RT-2881) ([6aeb1be](https://github.com/Eyhenij/rt-tools/commit/6aeb1be3acbe2aaf510efc831e5353477812097a))
- **rt:ui-kit-v2:** режим чтения чата после первого круга ревью (RT-3800) ([f7a7d82](https://github.com/Eyhenij/rt-tools/commit/f7a7d827f7572c493c26998c3277027005d7fd3f))
- **rt:ui-kit-v2:** сброс и перенос старых настроек после второго круга ревью (RT-2881) ([74768ad](https://github.com/Eyhenij/rt-tools/commit/74768ad3bb183c5f917a72ae6aec06f13f163146))
- **rt:ui-kit-v2:** сохранённое у людей переживает обновление и откат после независимого ревью (RT-2881) ([0f60b64](https://github.com/Eyhenij/rt-tools/commit/0f60b64d6b4e651aa20e839563ce7f49b745b843))
- **rt:ui-kit-v2:** фокус чата в режиме чтения после второго круга ревью (RT-3800) ([3691b17](https://github.com/Eyhenij/rt-tools/commit/3691b17aca2be59e5721931abfc6da3c79bcf681))
- **rt:ui-kit-v2:** хранилище кита и перенос старых настроек после первого круга ревью (RT-2881) ([1569ac5](https://github.com/Eyhenij/rt-tools/commit/1569ac5adf50385ffcff4b637b39b8347c3befa7))

* **rt:ui-kit-v2:** при полном или закрытом хранилище тяга панели рабочей области заканчивается, а непрочитанная запись не затирается; ключ ширин прежний (RT-2881)

### Features

- **rt:ui-kit-v2:** меню и рабочая область хранят состояние одним путём, прежние записи читаются (RT-2881) ([53a0cc0](https://github.com/Eyhenij/rt-tools/commit/53a0cc0d8566315b382ad80ac2748b55e1df9092))
- **rt:ui-kit-v2:** режим только для чтения у чата ИИ-ассистента (RT-3800) ([5a22dfe](https://github.com/Eyhenij/rt-tools/commit/5a22dfe2659ae78ff16c7c60b395b68d4f8470cd))

* **rt:ui-kit-v2:** вход `readonly` у `rt-ai-chat`, по умолчанию выключен: панель без поля сообщения, «Новой беседы», оценки ответа, «Спросить снова» под прерванным ответом, удаления беседы и готовых вопросов, с меткой «Read-only» в шапке и сообщением на месте поля (RT-3800)
* **rt:ui-kit-v2:** две новые подписи, `aiReadOnly` и `aiReadOnlyNotice`: приложению со своим переводчиком добавить обе в словарь. Английский текст кит показывает только вместо пустого ответа переводчика; ключ, отданный вместо подписи, будет виден на экране (RT-3800)
* **rt:ui-kit-v2:** в разметке всех чатов значок и название шапки стоят внутри `rt-ai-chat__title-name`, действия строки беседы — внутри `rt-ai-chat-thread-actions`; селектор приложения с прямым потомком перестаёт совпадать (RT-3800)
* **rt:ui-kit-v2:** `RtKitStorage.clear()` сбрасывает сохранённое боковым меню и открытыми рабочими областями этого приложения, `clear(['inbox'])` — и названные; тема, таблицы и ключи соседа остаются (RT-2881)
* **rt:ui-kit-v2:** боковое меню под общим ключом показывает настройки первого кита, пока своей записи нет; в живую запись они не дописываются (RT-2881)
* **rt:ui-kit-v2:** под своим `storageKey` меню без номера показывает `default` своей записи, если `main` в ней нет (RT-2881)

## [0.55.1](https://github.com/Eyhenij/rt-tools/compare/rt-ui-kit-v2%400.55.0...rt-ui-kit-v2%400.55.1) (2026-11-29)

### Bug Fixes

- **rt:ui-kit-v2:** закрытая шторка внутри открытой не видна (RT-3752) ([f40b19f](https://github.com/Eyhenij/rt-tools/commit/f40b19f8da9d236a1d33fef31ce852593860131c))

# [0.55.0](https://github.com/Eyhenij/rt-tools/compare/rt-ui-kit-v2%400.54.0...rt-ui-kit-v2%400.55.0) (2026-11-27)

### Bug Fixes

- **rt:ui-kit-v2:** значок рисуется до завершения потока запроса, после первого круга ревью (RT-3715) ([b709959](https://github.com/Eyhenij/rt-tools/commit/b709959398579464817c772759fa33cca00689ee))
- **rt:ui-kit-v2:** кеш значка без нового класса rxjs, после второго круга ревью (RT-3715) ([5dbd100](https://github.com/Eyhenij/rt-tools/commit/5dbd10097bdd45fc27d6abf5a6eb4879497309a4))
- **rt:ui-kit-v2:** тёмный узел набора тёмный и под rt-theme-dark (RT-3732) ([b3cf0c6](https://github.com/Eyhenij/rt-tools/commit/b3cf0c64b133635de7de11b945f5c1abc093bf4e))

# [0.54.0](https://github.com/Eyhenij/rt-tools/compare/rt-ui-kit-v2%400.53.0...rt-ui-kit-v2%400.54.0) (2026-11-27)

### Bug Fixes

- **rt:ui-kit-v2:** «Сбросить» в шторке отборов страницы — маленькая кнопка, как «Применить» (RT-3531) ([04522f5](https://github.com/Eyhenij/rt-tools/commit/04522f54bc37f7349605399eac5f9d5fea5bfecf))
- **rt:ui-kit-v2:** асайд-шторка проходит Angular Doctor и проверку готового — шаблоны историй в своих файлах (RT-3532) ([a9d1287](https://github.com/Eyhenij/rt-tools/commit/a9d1287e44aa780d2f1ff863270b036f0407705d))
- **rt:ui-kit-v2:** в шторке периода стрелки месяца в одной строке с его названием (RT-3531) ([1399a81](https://github.com/Eyhenij/rt-tools/commit/1399a81386cee6b4b22ec1c8c99150aba1a3532c))
- **rt:ui-kit-v2:** календарь в шторке держит высоту шести недель, месяц покороче по центру (RT-3531) ([16d8812](https://github.com/Eyhenij/rt-tools/commit/16d88125ea6c6a1a2759a5996aebcfdb813d865d))
- **rt:ui-kit-v2:** карточки шторки вынесены в свои листы стилей — лист выбора вернулся под предел сборки (RT-3531) ([7958aff](https://github.com/Eyhenij/rt-tools/commit/7958aff479cf43ab4144cd3826eaa753237eeedd))
- **rt:ui-kit-v2:** кольцо фокуса нижней строки вопроса идёт по скруглению карточки, а не срезается углом (RT-3532) ([c49ddd1](https://github.com/Eyhenij/rt-tools/commit/c49ddd1ea52952280f8db97874f940007670f53f))
- **rt:ui-kit-v2:** надзаголовок, подпись и бэйджи шторки стоят под шапкой по краю содержимого, в шапке только «×», заголовок и кнопки (RT-3532) ([76cf21a](https://github.com/Eyhenij/rt-tools/commit/76cf21a90dddc3d1fc6e062203c4c0260ab5a144))
- **rt:ui-kit-v2:** отказы набора проверок перед отправкой по шторкам (RT-3531) ([e301961](https://github.com/Eyhenij/rt-tools/commit/e301961d5a4d4c7aa76850f9107461de33104e2b))
- **rt:ui-kit-v2:** подвал панели-шторки — подвал шторки кита с полями 12, эталоны шторок; совпадение с макетом 348 из 348 (RT-3532) ([95715c5](https://github.com/Eyhenij/rt-tools/commit/95715c5407a1c4f11e51974be3268db589a82712))
- **rt:ui-kit-v2:** правки RT-3709 после второго круга ревью (RT-3709) ([f1c9f7d](https://github.com/Eyhenij/rt-tools/commit/f1c9f7d9961edd9fd6902f30d62fdeb6186df98c))
- **rt:ui-kit-v2:** правки RT-3709 после первого круга ревью (RT-3709) ([52ff73a](https://github.com/Eyhenij/rt-tools/commit/52ff73a01d72e3ca23e5f592f5e804e6dd349ae2))
- **rt:ui-kit-v2:** правки RT-3723 после второго круга ревью (RT-3723) ([c730748](https://github.com/Eyhenij/rt-tools/commit/c730748616c4bb22b02e77fe6b0068ba8d4427da))
- **rt:ui-kit-v2:** правки RT-3723 после первого круга ревью (RT-3723) ([b2c517f](https://github.com/Eyhenij/rt-tools/commit/b2c517f38abeebf29aef220efc4f904cfebc7dcf))
- **rt:ui-kit-v2:** правки асайда-шторки после второго круга ревью (RT-3532) ([80be0f4](https://github.com/Eyhenij/rt-tools/commit/80be0f4a6910d50004a888a4cff4f52dad990474))
- **rt:ui-kit-v2:** правки асайда-шторки после первого круга ревью (RT-3532) ([5da4cc3](https://github.com/Eyhenij/rt-tools/commit/5da4cc3d4800d6c69dc3696c99c9548cdd6ca4ca)), closes [#returnFocus](https://github.com/Eyhenij/rt-tools/issues/returnFocus) [#inPopoverSheet](https://github.com/Eyhenij/rt-tools/issues/inPopoverSheet)
- **rt:ui-kit-v2:** правки шторок после второго круга ревью (RT-3531) ([4c40994](https://github.com/Eyhenij/rt-tools/commit/4c40994cd9112f9fd3c3b50f0bbf3a74a2b84488))
- **rt:ui-kit-v2:** правки шторок после второго круга ревью (RT-3617) ([a0f21bd](https://github.com/Eyhenij/rt-tools/commit/a0f21bd9a432783166a51967a33257851167a9c1))
- **rt:ui-kit-v2:** правки шторок после первого круга ревью (RT-3531) ([32dce5a](https://github.com/Eyhenij/rt-tools/commit/32dce5a4c90f54ed8a6e4d229bcc40563f67beee))
- **rt:ui-kit-v2:** правки шторок после первого круга ревью (RT-3617) ([9574588](https://github.com/Eyhenij/rt-tools/commit/957458824f67a9450889eea54f7e33be1c1c530a))
- **rt:ui-kit-v2:** правки эпика шторок после ревью всего эпика (RT-3723) ([f5a0fe9](https://github.com/Eyhenij/rt-tools/commit/f5a0fe9bb2dd5e3f4352be7ae7734a3b9b2d2dc0))
- **rt:ui-kit-v2:** скругление карточек вопроса — шаг xl шкалы (15), ряд вкладок шторки центруется без плавной прокрутки (RT-3532) ([6abb0f8](https://github.com/Eyhenij/rt-tools/commit/6abb0f88591fbdfde843afa02638c3b4d04f32c9))
- **rt:ui-kit-v2:** шторка без эффектов, пишущих сигналы, спеки новых директив — под проверку Angular Doctor из главной ветки (RT-3531) ([3a96ae0](https://github.com/Eyhenij/rt-tools/commit/3a96ae0dfb46c9d106a691deb70d84011f69924a))
- **rt:ui-kit-v2:** шторка встаёт во всю высоту, только пока показана экранная клавиатура (RT-3531) ([ca6a117](https://github.com/Eyhenij/rt-tools/commit/ca6a1175c89d65ad35ff0d52e7ff65f56bbfc782))
- **rt:ui-kit-v2:** шторка не выходит за ящик, высота шторки даты не прыгает на вкладках (RT-3531) ([9099f9d](https://github.com/Eyhenij/rt-tools/commit/9099f9d83102292a3bd81ca607db0b137b4255cb))

* **rt:ui-kit-v2:** прерванный системой свайп шторки (звонок, жест от края экрана) возвращает панель на место и не закрывает шторку следующим касанием (RT-3723)
* **rt:ui-kit-v2:** после закрытия шторки `rt-autocomplete` фокус остаётся в поле, а не падает на страницу (RT-3723)
* **rt:ui-kit-v2:** шторка асайда рисует «×» всегда: и у `rt-aside-header` с `[closable]="false"`, и у панели без шапки кита. Без него панель с выключенным закрытием по фону оставалась на телефоне без выхода. «×» шапки кита закрывает и панель под `disableClose`, как стрелка на широком экране; у панели без шапки кита кнопки стоят в подвале, и «×» шторки под `disableClose` её не закрывает (RT-3723)
* **rt:ui-kit-v2:** компонент, открытый `RtAsideService.open()` без `<rt-aside>`, на телефоне открывается сбоку с затемнением и Escape, как до шторки. `<rt-aside>`, нарисованный позже, под `@if` с данными или `@defer`, возвращает панель в шторку, а снятый ставит её снова сбоку (RT-3723)
* **rt:ui-kit-v2:** второй палец больше не сдвигает, не отпускает и не прерывает свайп шторки (RT-3723)
* **rt:ui-kit-v2:** касание поля `rt-autocomplete`, оставшегося в фокусе после закрытой шторки, снова открывает шторку (RT-3723)

### Features

- **rt:ui-kit-v2:** асайд до 480 точек открывается шторкой кита во всю высоту — служба, правая панель рамки, шапка и подвал шторки (RT-3532) ([d576dcb](https://github.com/Eyhenij/rt-tools/commit/d576dcbef66698b8f1ba6c72d8aa5f78c3327c98))
- **rt:ui-kit-v2:** асайд-шторка закрывается свайпом, «×» и полосой с вопросом внизу, Escape, фокус и вкладки по правилам шторок (RT-3532) ([bf13d84](https://github.com/Eyhenij/rt-tools/commit/bf13d84f220320a1e18cbe128620b97a8d087c83))
- **rt:ui-kit-v2:** высота, действие в шапке и вопрос у каждой шторки по её случаю (RT-3531) ([8ccf80e](https://github.com/Eyhenij/rt-tools/commit/8ccf80e23b5b2c776be3863ebda4fecede5b389b))
- **rt:ui-kit-v2:** истории асайда-шторки на 375 и 600 точках — кадры макета от панели записи до вкладок каруселью (RT-3532) ([9840b19](https://github.com/Eyhenij/rt-tools/commit/9840b19ca74cebc06e3c3eca08d1f61e140aae89))
- **rt:ui-kit-v2:** кнопки подвала асайда-шторки шагом шапки — высота 32, шрифт 13; совпадение с макетом 322 из 322 (RT-3532) ([8b18bbf](https://github.com/Eyhenij/rt-tools/commit/8b18bbf0b700b16f2ca2e4caf23bb59021dac07d))
- **rt:ui-kit-v2:** под шапкой асайда-шторки черта как у подвала, истории «Вкладки» и «Подвал» (RT-3532) ([a6ab547](https://github.com/Eyhenij/rt-tools/commit/a6ab54707ea6457409ffdfc1ea0ce05954d48526))
- **rt:ui-kit-v2:** подвал шторки с полями 12, красная опасная кнопка асайда и вопрос листом действий (RT-3532) ([dfc6020](https://github.com/Eyhenij/rt-tools/commit/dfc6020d7b58ec4fbf12490aa5e146c6ca0d6706))
- **rt:ui-kit-v2:** пять списков выбора рисуют в шторке карточки, вход sheetCards возвращает прежние строки (RT-3531) ([b417dc7](https://github.com/Eyhenij/rt-tools/commit/b417dc7fb7c39f5784a7d12deab5f51669aacb4f))
- **rt:ui-kit-v2:** свои шаблоны шапки и подвала шторки, правки по показу витрины (RT-3531) ([bdc2288](https://github.com/Eyhenij/rt-tools/commit/bdc2288a68ff95525857274ec72ace62bd112155))
- **rt:ui-kit-v2:** у опции описание, у флажка описание и вид карточки (RT-3531) ([f52f280](https://github.com/Eyhenij/rt-tools/commit/f52f280b2e2940a825862231c4d3b00bd03e4687))
- **rt:ui-kit-v2:** у шторки кнопка закрытия, действие в шапке, полная высота, Escape и блокировка прокрутки (RT-3531) ([67484ec](https://github.com/Eyhenij/rt-tools/commit/67484ecc4c17ab0d1470e99d9dfcd48c5c819ad0))
- **rt:ui-kit-v2:** чипы периода в шторке — карусель в одну строку по кругу (RT-3531) ([89c8217](https://github.com/Eyhenij/rt-tools/commit/89c82175b9e6549e90e2480cd75e51672bca0ff1))
- **rt:ui-kit-v2:** шторка из шторки открывается в той же шторке вторым экраном с шевроном «назад» (RT-3532) ([6017a7a](https://github.com/Eyhenij/rt-tools/commit/6017a7acdf435f21b17533e30abe5d72c053bff7))
- **rt:ui-kit-v2:** шторка с неприменённым выбором спрашивает перед закрытием (RT-3531) ([212622e](https://github.com/Eyhenij/rt-tools/commit/212622e1da3743879a2b8c184cf33ea5629a8290))
- **rt:ui-kit-v2:** шторки сведены с макетом по числам, истории шторки на каждое состояние (RT-3531) ([17c2494](https://github.com/Eyhenij/rt-tools/commit/17c2494ad67707cee14fbddad4e4f6ee99ef617e))

* **rt:ui-kit-v2:** у шторки `rt-bottom-sheet` в шапке всегда стоит кнопка закрытия слева, заголовок — по центру, слот `[sheetAction]` ставит действие справа (RT-3531)
* **rt:ui-kit-v2:** входы шторки `fullHeight` и `unsaved`, событие `applyRequest`: шторка во всю высоту по слову приложения и вопрос «применить / не применять / отмена» перед закрытием (RT-3531)
* **rt:ui-kit-v2:** каждая шторка открыта по высоте содержимого и встаёт во всю высоту, только пока человек печатает в её поле на сенсорном экране; с мышью высота прежняя. Шторка замечает это сама: списки с поиском, `rt-dynamic-selector`, отборы `rt-page-bar` и `rt-thread-list` входы `fullHeight` и `rtPopoverSheetFull` не ставят (RT-3531)
* **rt:ui-kit-v2:** карточка выбора под указателем берёт более плотную заливку; заливки меняют ручки `--rt-sheet-card-bg` и `--rt-sheet-card-bg-hover` (RT-3531)
* **rt:ui-kit-v2:** шторка вне оверлея сама держит прокрутку страницы и закрывается по Escape; при просьбе системы убрать движение появляется без выезда (RT-3531)
* **rt:ui-kit-v2:** у `[rtPopover]` входы `rtPopoverSheetFull`, `rtPopoverSheetAction`, `rtPopoverSheetUnsaved` и событие `rtPopoverSheetApply` (RT-3531)
* **rt:ui-kit-v2:** списки `rt-select`, `rt-multiselect`, `rt-autocomplete`, `rt-dynamic-selector` и `rt-table-filter-header` рисуют в шторке карточки с радиокнопкой, флажком или переключателем кита справа; вход `sheetCards` со значением `false` возвращает прежние строки, у отдельного `rt-dynamic-selector-popup` — вход `cards` (RT-3531)
* **rt:ui-kit-v2:** у опции необязательное `description` — вторая строка карточки в шторке; у `rt-checkbox` входы `description` и `card` (RT-3531)
* **rt:ui-kit-v2:** в шторках времени, даты со временем и периода «Готово» или «Применить» стоит справа в шапке, а не в подвале панели; с выбранным и не применённым значением шторка перед закрытием спрашивает. У панелей `rt-date-panel` и `rt-date-range-panel` вход `applyOutside` (RT-3531)
* **rt:ui-kit-v2:** время в шторке выбирает барабан: часы и минуты прокручиваются под полосой по центру и крутятся по кругу; у поля без времени барабан начинает с текущего времени, вход `timeStart="midnight"` у `rt-date-picker` и `rt-date-panel` — с `00:00`; у поля на широком экране колонки остаются списками (RT-3531)
* **rt:ui-kit-v2:** пока на телефоне открыта клавиатура, шторка стоит в части окна над ней, и последние строки списка достижимы; полную высоту шторка держит до закрытия, а не до ухода фокуса из поля (RT-3531)
* **rt:ui-kit-v2:** подсказка `rt-autocomplete` в шторке несёт радиокнопку справа, отмечена равная значению поля (RT-3531)
* **rt:ui-kit-v2:** у `rt-bottom-sheet` выход `discardRequest` и вход `ariaLabel`, у `rt-page-bar` выход `filtersDiscard`: ответ «Не применять» приходит отдельно от закрытия; шаблоны шапки и подвала получают просьбу применить `apply` (RT-3531)
* **rt:ui-kit-v2:** вопрос шторки берёт фокус на первый ответ, шторка под ним недоступна; закрытая шторка возвращает фокус туда, откуда её открыли; Escape внутри шторки не закрывает асайд или диалог вокруг неё (RT-3531)
* **rt:ui-kit-v2:** свои шапка и подвал шторки шаблонами: `<ng-template rtSheetHeader>` и `<ng-template rtSheetFooter>` у `rt-bottom-sheet`, входы `rtPopoverSheetHeader` и `rtPopoverSheetFooter` у `[rtPopover]`, входы `sheetHeaderTemplate` и `sheetFooterTemplate` у списков выбора; шаблон получает просьбу закрыть (RT-3531)
* **rt:ui-kit-v2:** «Готово» у `rt-multiselect` стоит в шапке шторки, в подвале остались счётчик и сброс (RT-3531)
* **rt:ui-kit-v2:** у `rt-dynamic-selector` в шторке «Применить» стоит в шапке, шторка спрашивает перед закрытием с неприменёнными отметками (RT-3531)
* **rt:ui-kit-v2:** у шторки отборов `rt-page-bar` «Применить» стоит в шапке, перед закрытием с неприменённым вводом она спрашивает; новый вход `filtersChanged` (RT-3531)
* **rt:ui-kit-v2:** в подвале шторки отборов `rt-page-bar` стоит «Сбросить», новое событие `filtersReset`; шторка после сброса остаётся открытой (RT-3531)
* **rt:ui-kit-v2:** у шторки `rt-date-picker` и `rt-date-range` есть заголовок — подпись поля или его доступное имя (RT-3531)
* **rt:ui-kit-v2:** код вопроса шторки перед закрытием и радиокнопки карточек выбора приходит при первом показе, а не со стартом приложения: он снял с ветки 11678 байт стартового набора (218731 → 207053). Против выпуска 0.53.0 стартовый набор вырос на 21692 байта, с 185800 до 207492 (+12 %), из них шторка — 14009 байт (7167 → 21176). Сбой загрузки снимает вопрос, шторка остаётся открытой. `rtPreloadSheetConfirm()` подгружает код вопроса заранее — для тестов и приложения, которому вопрос нужен сразу (RT-3709)
* **rt:ui-kit-v2:** шторка не прыгает по высоте при переключении вкладок даты и времени. Месяц календаря всегда в шесть недель и стоит по центру. Чипы периода стоят одним рядом каруселью с затенёнными краями. Длинный список встаёт во всю высоту. Шторка поднимается над клавиатурой, только когда клавиатура показана (RT-3617)
* **rt:ui-kit-v2:** `rt-aside` до 480 точек открывается шторкой кита во всю высоту. В шапке «×» слева, заголовок по центру, справа последняя кнопка слота `asidePrimary`; вкладки — один ряд каруселью. Escape закрывает верхнюю шторку, фокус встаёт на «×» и возвращается к открывшей кнопке. Панель из шторки открывается вторым экраном с шевроном «назад». Так же открывается правая панель `rt-container` (RT-3532)
* **rt:ui-kit-v2:** несохранённое у панели службы: признак `RtAsideRef.unsaved`, просьба записи `saveRequests()` и `requestSave()`. Свайп, полоса над шторкой и «×» с несохранённым сначала спрашивают листом действий внизу экрана. Экспорт `RtAsideSheet` и `RT_ASIDE_SHEET`, типы `TRtAsideSheetGesture`, `TRtAsideSheetQuestion` и `IRtAsideSheetCloseRequest`, у `rt-aside-footer` вход `phoneCloseLabel` (RT-3532)
* **rt:ui-kit-v2:** новые подписи `rtKit.bottomSheetUnsavedTitle`, `rtKit.bottomSheetUnsavedMessage` и `rtKit.bottomSheetUnsavedDiscard`: приложение со своим словарём кита добавляет их у себя (RT-3531)
* **rt:ui-kit-v2:** у `rt-bottom-sheet` входы `headerTemplate` и `footerTemplate`; директивы `[rtPopoverSheetOptions]` и `[rtSheetTemplates]`; тип `IRtSheetTemplateContext` (RT-3531)
* **rt:ui-kit-v2:** у `rt-bottom-sheet` входы `confirmLabels`, `closeOnApply` и выходы `closeRequest`, `stayRequest`; типы `TRtSheetCloseReason`, `IRtSheetConfirmLabels` (RT-3532)
* **rt:ui-kit-v2:** у `rt-toolbar` выход `filtersDiscard`: на телефоне панель отборов — шторка с «Применить» в шапке, перед закрытием с неприменённым вводом она спрашивает (RT-3532)
* **rt:ui-kit-v2:** флажок, радиокнопка и переключатель кита сообщают о смене значения всплывающим событием `change` на своём узле; помощники `rtAnnounceChange`, `rtControlChangeOf`, `rtRegisterControlValue`, `rtFieldValues`, `rtSameFieldValues` и тип `IRtControlChange` (RT-3532)

### Performance Improvements

- **rt:ui-kit-v2:** радиокнопка карточек выбора приходит с первыми карточками, а не со стартом (RT-3709) ([5100a00](https://github.com/Eyhenij/rt-tools/commit/5100a00868bb4532c2dffce051fba9ace3a0405f))
- **rt:ui-kit-v2:** экран вопроса шторки — свой компонент, его код приходит при первом вопросе (RT-3709) ([a4e53bc](https://github.com/Eyhenij/rt-tools/commit/a4e53bc131462a8f6a766bf7ea2fc4ea10f767d4))

### BREAKING CHANGES

- **rt:ui-kit-v2:** что меняется на телефоне у панелей `rt-aside` приложения, обновившего кит без правок у себя (RT-3532):
    - до 480 точек каждая панель `RtAsideService` с `<rt-aside>` и правая панель `rt-container` открываются шторкой. Настройки, оставляющей панель сбоку, нет; `position`, `size`, `width` и `backdropClass` на телефоне не читаются;
    - в шторке кнопка слота `asideDismiss` прячется: её место у «×». Кит считает закрывающей любую такую кнопку без темы `danger`; кнопке со своим действием («Сбросить», «Черновик») нужен `[phoneCloseLabel]="false"` на `rt-aside-footer`. Последняя кнопка `asidePrimary` переезжает из подвала в шапку, и якоря e2e ищут её там;
    - у шапки с `[closable]="false"` в шторке стоит «×»: панель, которую нельзя было закрыть стрелкой, на телефоне закрывается им, и под `disableClose` тоже. `disableClose` держит свайп, нажатие по полосе и Escape;
    - у панели без `rt-aside-header` кнопки остаются в подвале, «×» рисует сама шторка;
    - панель отборов `rt-toolbar` на телефоне перед закрытием спрашивает. На «Не применять» приходит `filtersDiscard`: поля к применённым значениям возвращает приложение, без подписки они остаются с неприменённым вводом;
    - вопрос о несохранённом на телефоне — лист действий внизу, а не окно по центру. Панель службы спрашивает, только если приложение ставит `ref.unsaved` и слушает `saveRequests()`;
    - панель, открытая из шторки, — второй экран той же шторки с шевроном «назад».

- **rt:ui-kit-v2:** вопрос шторки перед закрытием при первом показе появляется не сразу, а когда придёт его код. Тест приложения, который ждёт вопрос в том же такте, зовёт до него `rtPreloadSheetConfirm()` (RT-3709)

- **rt:ui-kit-v2:** чипы периода `rt-date-range` в шторке стоят одним рядом каруселью, а не переносятся на строки, как в 0.53.0 (RT-3617)

- **rt:ui-kit-v2:** что меняется на телефоне у приложения, обновившего кит без правок у себя (RT-3531):
    - списки `rt-select`, `rt-multiselect`, `rt-autocomplete`, `rt-dynamic-selector` и `rt-table-filter-header` в шторке стоят карточками с отметкой кита справа; прежние строки возвращает `[sheetCards]="false"`. Свой шаблон опции, рисующий собственную галочку, окажется рядом с отметкой кита;
    - у `rt-bottom-sheet` слева в шапке всегда стоит кнопка закрытия, а слот `[sheetHeader]` стал средней колонкой шапки. Своя кнопка закрытия в `[sheetHeader]` даст две кнопки; шапку целиком заменяет `<ng-template rtSheetHeader>`;
    - свои `rt-bottom-sheet` приложения теперь держат прокрутку страницы и закрываются по Escape;
    - «Готово» и «Применить» ушли из подвала в шапку шторки у `rt-multiselect`, поля времени, даты со временем, периода и отборов `rt-page-bar`: якорей `date-panel-done`, `date-panel-apply` и `date-range-apply` в шторке поля больше нет; у `rt-dynamic-selector` в шторке нет своих кнопок;
    - шторки динамического селектора, отборов страницы, времени, даты со временем и периода перед закрытием с неприменённым выбором спрашивают;
    - время в шторке выбирает барабан, и у поля без времени он стоит на текущем времени: «Готово» пишет его без выбора. То же у отдельной `rt-date-panel` со входом `sheet`; старт с 00:00 — `timeStart="midnight"`;
    - в подвале шторки отборов `rt-page-bar` стоит «Сбросить»: поля очищает приложение по выходу `filtersReset`, а к применённым значениям возвращает по `filtersDiscard`. Без этих подписок кнопка и ответ «Не применять» полей не меняют;
    - о выборе в списке кита внутри отборов `rt-page-bar` шторка узнаёт только от приложения — входом `filtersChanged`; ввод в текстовые поля она замечает сама.

# [0.53.0](https://github.com/Eyhenij/rt-tools/compare/rt-ui-kit-v2%400.52.0...rt-ui-kit-v2%400.53.0) (2026-11-26)

### Bug Fixes

- **rt:agent-kit:** съёмка затронутых историй после первого круга ревью (RT-3629) ([b52f9dc](https://github.com/Eyhenij/rt-tools/commit/b52f9dcd86f2ea9917ed40cb44018b7567025de0))
- **rt:ui-kit-v2:** диалог подтверждения меню после второго круга ревью (RT-3646) ([4263e99](https://github.com/Eyhenij/rt-tools/commit/4263e9907a63e1e46892773d891c5b0623a9f56f))
- **rt:ui-kit-v2:** диалог подтверждения меню после первого круга ревью (RT-3646) ([35e996a](https://github.com/Eyhenij/rt-tools/commit/35e996a6dfda8a8cfb7e608ba3c2b7f10851bf23))
- **rt:ui-kit-v2:** загрузчик местных стилей после второго круга ревью (RT-3644) ([73097c1](https://github.com/Eyhenij/rt-tools/commit/73097c1ccb4ffb51cba586ed8887e01d2d3d1e53))
- **rt:ui-kit-v2:** загрузчик местных стилей после первого круга ревью (RT-3644) ([b1e4a99](https://github.com/Eyhenij/rt-tools/commit/b1e4a9979b83cffe0baa62a13d93498f618da2f8))
- **rt:ui-kit-v2:** значки и наборы после второго круга ревью (RT-3648) ([20127c2](https://github.com/Eyhenij/rt-tools/commit/20127c215b4a0bea09fba4d288c6ce95d8160d37))
- **rt:ui-kit-v2:** значки и наборы после первого круга ревью (RT-3648) ([ccfe5b9](https://github.com/Eyhenij/rt-tools/commit/ccfe5b904869f64bdeb7eccf161e181fa74a95b1))
- **rt:ui-kit-v2:** значки и наборы проходят проверки перед отправкой (RT-3648) ([c70917c](https://github.com/Eyhenij/rt-tools/commit/c70917c928a6dbc6f87953abe5348ccdb1fbeda0))
- **rt:ui-kit-v2:** истории значков и селектора после замены имён (RT-3648) ([8b69adb](https://github.com/Eyhenij/rt-tools/commit/8b69adb9f3913b4680b48c36aeb8f8e060ed4732))
- **rt:ui-kit-v2:** лист popover после второго круга ревью (RT-3645) ([63a902d](https://github.com/Eyhenij/rt-tools/commit/63a902df194be0a11e8574d8de087378d9f063b7))
- **rt:ui-kit-v2:** лист popover после первого круга ревью (RT-3645) ([e19acc2](https://github.com/Eyhenij/rt-tools/commit/e19acc2a57eadd7f44279b4c0d1a9e290e515d89))
- **rt:ui-kit-v2:** предупреждения о наборах значков остаются разработчику, порог веса переписан (RT-3648) ([e4a084a](https://github.com/Eyhenij/rt-tools/commit/e4a084a7e8d54e9f39b0247c5d6db0cdf9f2ee72))
- **rt:ui-kit-v2:** раздельные токены кита после второго круга ревью (RT-3643) ([3671389](https://github.com/Eyhenij/rt-tools/commit/367138904461f50adb57aca10e119eaad3f2d3d4))
- **rt:ui-kit-v2:** раздельные токены кита после первого круга ревью (RT-3643) ([1fda9f4](https://github.com/Eyhenij/rt-tools/commit/1fda9f4fa8eb20ee73943c53e7cc9b588d3711a5))
- **rt:ui-kit-v2:** таблица категорий значков не приезжает в приложение без неё (RT-3648) ([79dd4c8](https://github.com/Eyhenij/rt-tools/commit/79dd4c8c3df3924e332ab1979fdb88ebcc19009c))

### Features

- **rt:ui-kit-v2:** витрина показывает смену набора значков на ходу (RT-3648) ([584c7d3](https://github.com/Eyhenij/rt-tools/commit/584c7d387baff0e5b461bde99989732eb768972b))
- **rt:ui-kit-v2:** значки в ките называются только именами кита, перевода старых имён нет (RT-3648) ([0e1917d](https://github.com/Eyhenij/rt-tools/commit/0e1917d6a860d52bc9a991a0df76261db5755454))
- **rt:ui-kit-v2:** код диалога подтверждения пункта меню подгружается при первом подтверждении (RT-3646) ([17310d0](https://github.com/Eyhenij/rt-tools/commit/17310d0c0ce0d2e5f6b15f88fe5a91345a99f564))
- **rt:ui-kit-v2:** код нижнего листа popover подгружается при первом открытии (RT-3645) ([d316105](https://github.com/Eyhenij/rt-tools/commit/d3161058f122ce6a1a6cf9cc9bea7edd635a802e))
- **rt:ui-kit-v2:** набор значков меняется на ходу у приложения и у части страницы (RT-3648) ([4214d73](https://github.com/Eyhenij/rt-tools/commit/4214d73d866eae78d62b26a8030dd21c37a65fc7))
- **rt:ui-kit-v2:** наборы значков объявляются данными, недостающий рисунок берётся из запасного (RT-3648) ([3edfc6a](https://github.com/Eyhenij/rt-tools/commit/3edfc6ab5bd5b9ca713c7f03d170752dc3a84622))
- **rt:ui-kit-v2:** окна и панели получают набор значков той части, откуда их открыли (RT-3648) ([3eceb52](https://github.com/Eyhenij/rt-tools/commit/3eceb52959471af01be8f89920f7f49cd5f01b0e))
- **rt:ui-kit-v2:** переходный скрипт имён значков и проверка наборов (RT-3648) ([29f81b7](https://github.com/Eyhenij/rt-tools/commit/29f81b7a7e22f782f54a6d1ce3aa4927da9170c7))
- **rt:ui-kit-v2:** служба подгрузки местных стилей кита в точке входа scope-styles (RT-3644) ([0fe3d6c](https://github.com/Eyhenij/rt-tools/commit/0fe3d6cfe616f03af0a1823ebedb8675c528ed3b))
- **rt:ui-kit-v2:** токены режутся на базу и местные куски темы (RT-3643) ([fd3236d](https://github.com/Eyhenij/rt-tools/commit/fd3236d40e059a798cef3e31a401a70538fb9c2b))

### BREAKING CHANGES

- **rt:ui-kit-v2:** iconMaterialMap, IRtIconMaterialEntry и materialPairOf убраны. Значение glyph,
  равное имени кита, рисуется рисунком кита, любое другое — шрифтом Material приложения. Пункт меню,
  боковое меню, таблица и панель списка больше не переводят имена первого кита в имена кита.
- **rt:ui-kit-v2:** provideRtIcons(adres, materialAdres, options) заменён на provideRtIcons({ sets, default, glyphStrategy }); RT_ICONS_BASE_URL, RT_ICONS_MATERIAL_BASE_URL и тип IRtIcon.Drawing убраны; RtIconRegistry.request и symbolHref берут имя набора и признак заливки.
- **rt:ui-kit-v2:** имя info в наборе кита рисует другой значок, это видно в
  rt-menu-item и в колонке таблицы без замены имён в приложении.
- **rt:ui-kit-v2:** имя значка, которое приходит данными, должно быть именем кита. Меню и боковое меню
  не рисуют имён первого кита и под font. Значения операторов фильтра таблицы стали именами кита,
  dataTableIconName ничего не переводит. Вход icon у rt-speed-menu по умолчанию пуст. Статические имена
  в шаблонах заменяет migrations/rename-icon-names.mjs, таблица имён лежит рядом.
- **rt:ui-kit-v2:** класс шторки убран из публичной точки @rt-tools/ui-kit-v2/popover, а ручка открытой шторки IRtPopoverSheetOpened больше не несёт поле sheetRef: она несёт оверлей и поток dismissed. Код шторки подгружается при первом открытии; rtPreloadPopoverSheet подгружает его заранее.
