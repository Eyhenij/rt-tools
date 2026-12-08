# Progress

## Where we stand

- **State:** `этап-идёт`
- **Stage:** 8 of 8 — Пометки, потребители, журнал и пороги
- **Done:** все шаги 1.1–8.6: поля-строки во всех данных и настройках кита, метки устаревания, витрина и приложения на строке, журнал, план эпика, пороги
- **Next step:** закрытие этапов — живая проверка на витрине и первый круг ревью
- **PR:** not open yet

## Steps

- [x] 1.1 Спека места значка получает правило о поле-строке в данных, таблицу пар в контракте, исключение для полосы действий и группы переключателей, правило бокового меню со своим шаблоном и сценарии SC-UKV-2221…2238
- [x] 2.1 Трубы `rtIconPlace` и `rtGlyphPlace` и тип `TRtIconBy` во входе значка
- [x] 2.2 Обход полей значков в своём наборе: читает исходники публичных моделей, схем, настроек и токенов кита, находит поля с типом имени кита или именем `icon` и `*Icon` в экспортируемых интерфейсах и падает на поле без пары и без строки в `RT_ICON_FIELD_EXCEPTIONS`; исключения — значки, которые кит считает сам, и поля, которые значком не являются (`IRtIconSet.names`, `IButton.PlaceLook.icon`, `IRtAsideSheetButton.icon`, `IRtSideMenuIconContext.icon`); случай с подложенным исходником модели требует от обхода ровно одно поле без пары
- [x] 3.1 Боковое меню: `glyph` у пункта и у кнопки пункта; строка уходит в свой шаблон так же, как имя; предупреждение о значке вне набора читает то же поле, что и рисование: сначала `glyph`, затем `icon`; настройка значков избранного получает `glyphs` рядом с `icons`
- [x] 3.2 Быстрое меню, кнопка с меню, навигация по разделам; обязательные поля получают `TRtIconBy`
- [x] 3.3 Шапка страницы, её группы и полоса страницы
- [x] 4.1 Полоса действий и группа переключателей: `glyph` побеждает
- [x] 4.2 Фильтр, действия деталей рабочей области, метки шапки шторки
- [x] 5.1 Уведомление и тост: `glyph` рядом с `icon`; токен строк важности `RT_TOAST_SEVERITY_GLYPHS` объявлен без значения по умолчанию, читается как необязательный и, когда задан, сильнее токена имён
- [x] 5.2 Логотип сервиса и дата сообщения чата (`dateGlyph`)
- [x] 6.1 Модель, разбор и схемы ссылки и источников получают `glyph`
- [x] 6.2 Блоки ссылки и источников рисуют строку раньше имени по умолчанию
- [x] 7.1 Настройки кита `invitationButtonGlyph` и `clearGlyph`; вход побеждает настройку, строка настройки — имя настройки
- [x] 8.1 Старые поля и токен имён помечены устаревшими с именем замены; истории и витрина кита задают значок строкой
- [x] 8.2 Меню админки, действия чата админки и дата сообщения примера записей задают значок строкой
- [x] 8.3 Журнал кита называет пары, переименования, переворот порядка и смену типа чтения `icon`
- [x] 8.4 План эпика называет срок снятия полей RT-3872
- [x] 8.5 Порог веса кита пересчитан
- [x] 8.6 Порог проверки Angular пересчитан

## Decisions along the way

- **Цена:** сверх плана — два круга ревью с правками, три прогона набора перед отправкой, одна правка шаблона витрины и одна правка трубы меню после тестов приложений; плюс 548 байт к весу кита и одна находка Angular Doctor.
- **Отменено:** решение хода работы «строка настроек выбора из списка берётся, пока старый вход держит умолчание» — заменено правилом «пока вход не привязан» по первому кругу ревью.
- **Слово владельца 08.12.2026:** «приоритетная сессия гоняет тесты после текущего не запускай пока». Набор перед отправкой этой задачи доведён до конца; новых тяжёлых запусков после него нет до слова владельца.
- **Без вида:** «Одобряю план RT-3872». Поля-строки не меняют вид кита; исключение — пункт полосы действий и группы переключателей с обоими полями, его одобрил владелец ответом 3 разбора.
- **Ветка задачи взята от ветки эпика с главной, влитой локально (`bd389e9e5`):** главная ушла на 80 коммитов (правила и хуки, кит не тронут), слияние без конфликтов; без него сторож не давал отвести ветку от эпика. Слияние уходит на хост вместе с PR задачи.
- **Связи:** `projects/ui-kit-v2/src/lib/components/icon/rt-icon-place.pipe.ts` outgoing 0 → 2, превышение: трубы читают логику места и Angular. Число стоит в одобренной редакции плана 0cc4451c6106, первая редакция его не несла.
- **Связи:** `projects/ui-kit-v2/src/lib/components/page-header/bar/rt-page-bar.component.ts` outgoing 10 → 11, превышение: компонент берёт трубу места из входа значка. Число стоит в одобренной редакции плана 0cc4451c6106.
- **Связи:** `projects/ui-kit-v2/src/lib/components/page-header/bar/rt-page-bar.model.ts` outgoing 1 → 2, превышение: модель берёт тип `TRtIconBy` из входа значка. Число стоит в одобренной редакции плана 0cc4451c6106.
- **Связи:** `projects/ui-kit-v2/src/lib/components/section-nav/rt-section-nav.model.ts` outgoing 1 → 2, превышение: модель берёт тип `TRtIconBy` из входа значка. Число стоит в одобренной редакции плана 0cc4451c6106.
- **Связи:** `projects/ui-kit-v2/src/lib/components/service-logo/rt-service-logo.model.ts` outgoing 1 → 2, превышение: модель берёт тип `TRtIconBy` из входа значка. Число стоит в одобренной редакции плана 0cc4451c6106.
- **Связи:** `projects/ui-kit-v2/src/lib/components/side-menu/rt-side-menu.model.ts` outgoing 1 → 2, превышение: модель берёт тип `TRtIconBy` из входа значка. Число стоит в одобренной редакции плана 0cc4451c6106.
- **Связи:** `projects/ui-kit-v2/src/lib/components/speed-menu/rt-speed-menu.component.ts` outgoing 7 → 8, превышение: компонент берёт трубу места из входа значка. Число стоит в одобренной редакции плана 0cc4451c6106.
- **Связи:** `projects/ui-kit-v2/src/lib/components/speed-menu/rt-speed-menu.model.ts` outgoing 1 → 2, превышение: модель берёт тип `TRtIconBy` из входа значка. Число стоит в одобренной редакции плана 0cc4451c6106.
- **Связи:** `projects/ui-kit-v2/src/lib/components/workspace-details/rt-workspace-details.model.ts` outgoing 5 → 6, превышение: модель берёт тип `TRtIconBy` из входа значка. Число стоит в одобренной редакции плана 0cc4451c6106.
- **Живая проверка:** витрина своей ветки на порту 6007, закреплённый Chrome. В 29 историях значки рисуются строкой: тост, полоса действий, навигация по разделам, быстрое меню, группа переключателей, боковое меню, блоки ссылки и источников, чат. Видимых значков 715, пустых 0. В раскрытом меню кнопки с меню два пункта рисуют `ico-edit` и `ico-copy` размером 14×14.
- **Проверка приложений:** линтер и типы затронутых проектов зелёные, 131 задача; тесты — 62 задачи. Тесты админки и страницы чатов нашли ошибку сборки шаблона подпункта меню, она исправлена коммитом 7e68d49ca.
- **Сценарии вне набора обхода:** отказ от номеров SC-UKV-2220…2238 в `projects/ui-kit-v2/src/lib/components/icon/rt-icon-field-walk.spec.ts` и `projects/ui-kit-v2/src/lib/components/icon/rt-icon-place.pipe.spec.ts`. Обход проверяет пары полей, трубы — своё правило места; сценарии рисования лежат в `rt-icon-glyph-data.spec.ts` и в наборах своих компонентов.
- **Порог веса кита:** часть значка выросла с 15495 до 15871 байт, весь набор — с 223758 до 224204 байт, gzip с 56787 до 56883. Рост дают две новые трубы места значка.
- **Порог веса кита после кругов ревью:** часть значка выросла с 15871 до 15926 байт, весь набор — с 224204 до 224306 байт, gzip до 56921. Рост дают `rtModelGlyph` и флаги заданного входа выбора из списка.
- **Набор перед отправкой, снимки витрины:** история «Option template» группы переключателей не дорисовалась. Свой шаблон варианта в витрине читал `option.icon`, а данные историй перешли на `glyph`, и значок получал пустое имя. Шаблон читает `option.glyph`.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/toggle-button-group/stories/component/test-toggle-button-group-matrix.component.ts` — свой шаблон варианта в витрине читает строку значка
- **Порог Angular Doctor:** правило имени файла и класса выросло с 536 до 537 находок. Новая находка — `projects/ui-kit-v2/src/lib/components/icon/rt-icon-place.pipe.ts`: правило не принимает суффикс `.pipe`, которым в дереве названы все трубы.
- **Тесты рядом с компонентами:** сценарии меню, чата и блоков ссылки и источников лежат рядом со своими компонентами, а не в наборе `rt-icon-glyph-data.spec.ts`. Там уже стоят стенды этих компонентов.
- **Пустая строка от модели:** в блоках ссылки и источников чата пустой `glyph` из ответа считается незаданным. Модель шлёт пустую строку вместо пропуска, и снимать значок по ней нельзя. Правило в описании уточнено.
- **Строка настроек выбора из списка:** она берётся, пока старый вход держит своё умолчание. Явный `null` на старом входе при пустом умолчании и заданной строке настроек значок не снимает.
- **Шапка страницы:** её логика импортирует вход значка вместо `core`, вид пункта и группы несёт готовое место `IRtIconPlace`.
- **Файл добавлен:** `apps/auth-example-admin/src/app/records/records.page.ts` — потребитель дерева задаёт значок строкой, шаг 8.2
- **Файл добавлен:** `docs/specs/ui-kit-v2/icon-single-input/implementation.md` — договорённость о полях-строках, шаг 1.1
- **Файл добавлен:** `docs/specs/ui-kit-v2/icon-single-input/scenarios.md` — договорённость о полях-строках, шаг 1.1
- **Файл добавлен:** `docs/specs/ui-kit-v2/icon-single-input/spec.md` — договорённость о полях-строках, шаг 1.1
- **Файл добавлен:** `libs/message-bus-admin/chat/util/src/lib/chat-workspace.logic.ts` — потребитель дерева задаёт значок строкой, шаг 8.2
- **Файл добавлен:** `libs/message-bus-admin/common/container/feature/src/lib/admin-container.component.ts` — потребитель дерева задаёт значок строкой, шаг 8.2
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/action-bar/CONTEXT.md` — описание компонента, его назвал сторож документов в коммите кода
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/action-bar/rt-action-bar.component.html` — шаблон берёт место значка из строки и старого поля
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/action-bar/rt-action-bar.component.ts` — поле-строка рядом со старым полем или его чтение
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/action-bar/rt-action-bar.model.ts` — поле-строка рядом со старым полем или его чтение
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/action-bar/stories/component/test-action-bar-holder.component.ts` — витрина задаёт значок строкой, шаг 8.1
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/action-bar/stories/component/test-action-bar-matrix.component.ts` — витрина задаёт значок строкой, шаг 8.1
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/action-bar/stories/component/test-action-bar-sheet.component.ts` — витрина задаёт значок строкой, шаг 8.1
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/action-bar/stories/component/test-action-bar.component.ts` — витрина задаёт значок строкой, шаг 8.1
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/aside/header/rt-aside-header.component.html` — шаблон берёт место значка из строки и старого поля
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/aside/header/rt-aside-header.model.ts` — поле-строка рядом со старым полем или его чтение
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/card/stories/component/test-card-matrix.component.ts` — витрина задаёт значок строкой, шаг 8.1
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/dynamic-selector/rt-dynamic-selector-defaults.ts` — поле-строка рядом со старым полем или его чтение
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/dynamic-selector/rt-dynamic-selector-icons.base.spec.ts` — сценарий или прежний тест под новое поле
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/dynamic-selector/rt-dynamic-selector-icons.base.ts` — поле-строка рядом со старым полем или его чтение
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/filter-control/rt-filter-control.model.ts` — поле-строка рядом со старым полем или его чтение
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/filter-control/stories/component/test-filter-control-matrix.component.ts` — витрина задаёт значок строкой, шаг 8.1
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/icon/index.ts` — вход значка отдаёт трубы, шаг 2.1
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/icon/rt-icon-field-walk.spec.ts` — сценарий или прежний тест под новое поле
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/icon/rt-icon-glyph-data.spec.ts` — сценарий или прежний тест под новое поле
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/icon/rt-icon-place.logic.ts` — поле-строка рядом со старым полем или его чтение
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/icon/rt-icon-place.pipe.spec.ts` — сценарий или прежний тест под новое поле
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/icon/rt-icon-place.pipe.ts` — поле-строка рядом со старым полем или его чтение
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/page-header/bar/rt-page-bar.component.html` — шаблон берёт место значка из строки и старого поля
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/page-header/bar/rt-page-bar.component.ts` — поле-строка рядом со старым полем или его чтение
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/page-header/bar/rt-page-bar.model.ts` — поле-строка рядом со старым полем или его чтение
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/page-header/mobile/rt-page-header-mobile.component.html` — шаблон берёт место значка из строки и старого поля
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/page-header/rail/rt-page-actions.component.html` — шаблон берёт место значка из строки и старого поля
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/page-header/rail/rt-page-actions.component.ts` — поле-строка рядом со старым полем или его чтение
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/page-header/rail/rt-page-phone-menu.component.html` — шаблон берёт место значка из строки и старого поля
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/page-header/rail/rt-page-rail.component.html` — шаблон берёт место значка из строки и старого поля
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/page-header/rt-page-header.component.html` — шаблон берёт место значка из строки и старого поля
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/page-header/rt-page-header.logic.spec.ts` — сценарий или прежний тест под новое поле
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/page-header/rt-page-header.logic.ts` — поле-строка рядом со старым полем или его чтение
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/page-header/rt-page-header.model.ts` — поле-строка рядом со старым полем или его чтение
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/page-header/stories/component/test-page-header-end.component.ts` — витрина задаёт значок строкой, шаг 8.1
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/page-header/stories/component/test-page-header-matrix.component.ts` — витрина задаёт значок строкой, шаг 8.1
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/page-header/stories/component/test-page-header-sheet.component.ts` — витрина задаёт значок строкой, шаг 8.1
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/page-header/stories/component/test-page-header-vertical.component.ts` — витрина задаёт значок строкой, шаг 8.1
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/page-header/stories/component/test-page-header-vertical.data.ts` — витрина задаёт значок строкой, шаг 8.1
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/page-header/stories/component/test-page-header.component.ts` — витрина задаёт значок строкой, шаг 8.1
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/section-nav/rt-section-nav.component.html` — шаблон берёт место значка из строки и старого поля
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/section-nav/rt-section-nav.component.ts` — поле-строка рядом со старым полем или его чтение
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/section-nav/rt-section-nav.model.ts` — поле-строка рядом со старым полем или его чтение
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/section-nav/stories/component/test-section-nav-matrix.component.ts` — витрина задаёт значок строкой, шаг 8.1
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/section-nav/stories/section-nav.stories.ts` — витрина задаёт значок строкой, шаг 8.1
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/service-block/stories/component/test-service-block-panel.component.ts` — витрина задаёт значок строкой, шаг 8.1
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/service-logo/CONTEXT.md` — описание компонента, его назвал сторож документов в коммите кода
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/service-logo/rt-service-logo.component.html` — шаблон берёт место значка из строки и старого поля
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/service-logo/rt-service-logo.component.ts` — поле-строка рядом со старым полем или его чтение
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/service-logo/rt-service-logo.model.ts` — поле-строка рядом со старым полем или его чтение
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/service-logo/stories/component/story-placeholder-marks.ts` — витрина задаёт значок строкой, шаг 8.1
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/side-menu/favorites/rt-side-menu-favorites.component.html` — шаблон берёт место значка из строки и старого поля
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/side-menu/favorites/rt-side-menu-favorites.component.ts` — поле-строка рядом со старым полем или его чтение
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/side-menu/rt-side-menu-icon.component.spec.ts` — сценарий или прежний тест под новое поле
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/side-menu/rt-side-menu-icon.logic.ts` — поле-строка рядом со старым полем или его чтение
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/side-menu/rt-side-menu-icon.pipe.ts` — труба значка меню принимает `null` от трубы места: строгая проверка шаблонов приложений иначе не собиралась
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/side-menu/rt-side-menu-settings.service.ts` — поле-строка рядом со старым полем или его чтение
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/side-menu/rt-side-menu.component.html` — шаблон берёт место значка из строки и старого поля
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/side-menu/rt-side-menu.component.ts` — поле-строка рядом со старым полем или его чтение
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/side-menu/rt-side-menu.model.ts` — поле-строка рядом со старым полем или его чтение
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/side-menu/stories/component/side-menu-favorites-story-data.ts` — витрина задаёт значок строкой, шаг 8.1
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/side-menu/stories/component/side-menu-story-data.ts` — витрина задаёт значок строкой, шаг 8.1
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/side-menu/stories/side-menu-favorites.stories.ts` — витрина задаёт значок строкой, шаг 8.1
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/side-menu/sub-item/rt-side-menu-sub-item.component.html` — шаблон берёт место значка из строки и старого поля
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/side-menu/sub-item/rt-side-menu-sub-item.component.spec.ts` — сценарий или прежний тест под новое поле
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/side-menu/sub-item/rt-side-menu-sub-item.component.ts` — поле-строка рядом со старым полем или его чтение
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/speed-menu/rt-speed-menu.component.html` — шаблон берёт место значка из строки и старого поля
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/speed-menu/rt-speed-menu.component.ts` — поле-строка рядом со старым полем или его чтение
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/speed-menu/rt-speed-menu.model.ts` — поле-строка рядом со старым полем или его чтение
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/speed-menu/stories/component/test-speed-menu.data.ts` — витрина задаёт значок строкой, шаг 8.1
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/split-button/rt-split-button.component.html` — шаблон берёт место значка из строки и старого поля
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/split-button/rt-split-button.model.ts` — поле-строка рядом со старым полем или его чтение
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/split-button/stories/component/test-split-button-matrix.component.ts` — витрина задаёт значок строкой, шаг 8.1
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/split-button/stories/component/test-split-button-sheet.component.ts` — витрина задаёт значок строкой, шаг 8.1
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/split-button/stories/component/test-split-button.component.ts` — витрина задаёт значок строкой, шаг 8.1
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/toast/CONTEXT.md` — описание компонента, его назвал сторож документов в коммите кода
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/toast/rt-toast.component.html` — шаблон берёт место значка из строки и старого поля
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/toast/rt-toast.component.ts` — поле-строка рядом со старым полем или его чтение
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/toast/rt-toaster.component.ts` — поле-строка рядом со старым полем или его чтение
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/toast/rt-toaster.model.ts` — поле-строка рядом со старым полем или его чтение
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/toast/stories/component/test-toast-matrix.component.ts` — витрина задаёт значок строкой, шаг 8.1
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/toggle-button-group/rt-toggle-button-group.component.html` — шаблон берёт место значка из строки и старого поля
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/toggle-button-group/rt-toggle-button-group.component.ts` — поле-строка рядом со старым полем или его чтение
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/toggle-button-group/rt-toggle-button-group.model.ts` — поле-строка рядом со старым полем или его чтение
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/toggle-button-group/stories/component/test-toggle-button-group-forms.component.ts` — витрина задаёт значок строкой, шаг 8.1
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/toggle-button-group/stories/component/toggle-button-group-cases.ts` — витрина задаёт значок строкой, шаг 8.1
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/workspace-details/rt-workspace-details.component.html` — шаблон берёт место значка из строки и старого поля
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/workspace-details/rt-workspace-details.model.ts` — поле-строка рядом со старым полем или его чтение
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/workspace-details/stories/component/test-workspace-details-matrix.component.ts` — витрина задаёт значок строкой, шаг 8.1
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/config/rt-kit-config.model.ts` — поле-строка рядом со старым полем или его чтение
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/platform/notification.model.ts` — поле-строка рядом со старым полем или его чтение
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/util/link-data.spec.ts` — сценарий или прежний тест под новое поле
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/util/link-data.ts` — поле-строка рядом со старым полем или его чтение
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/util/link.schema.spec.ts` — сценарий или прежний тест под новое поле
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/util/link.schema.ts` — поле-строка рядом со старым полем или его чтение
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/util/sources-data.spec.ts` — сценарий или прежний тест под новое поле
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/util/sources-data.ts` — поле-строка рядом со старым полем или его чтение
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/util/sources.schema.spec.ts` — сценарий или прежний тест под новое поле
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/util/sources.schema.ts` — поле-строка рядом со старым полем или его чтение
- **Файл добавлен:** `projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/blocks/link/rt-ai-chat-link.component.html` — шаблон берёт место значка из строки и старого поля
- **Файл добавлен:** `projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/blocks/link/rt-ai-chat-link.component.spec.ts` — сценарий или прежний тест под новое поле
- **Файл добавлен:** `projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/blocks/link/rt-ai-chat-link.component.ts` — поле-строка рядом со старым полем или его чтение
- **Файл добавлен:** `projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/blocks/link/stories/component/ai-chat-link.fixture.ts` — витрина задаёт значок строкой, шаг 8.1
- **Файл добавлен:** `projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/blocks/rt-ai-chat-blocks.link.spec.ts` — сценарий или прежний тест под новое поле
- **Файл добавлен:** `projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/blocks/sources/rt-ai-chat-sources.component.html` — шаблон берёт место значка из строки и старого поля
- **Файл добавлен:** `projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/blocks/sources/rt-ai-chat-sources.component.ts` — поле-строка рядом со старым полем или его чтение
- **Файл добавлен:** `projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/blocks/sources/stories/component/ai-chat-sources.fixture.ts` — витрина задаёт значок строкой, шаг 8.1
- **Файл добавлен:** `projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/rt-ai-chat.model.ts` — поле-строка рядом со старым полем или его чтение
- **Файл добавлен:** `projects/ui-kit-v2/src/rich-editor/lib/components/chat/rt-chat.component.html` — шаблон берёт место значка из строки и старого поля
- **Файл добавлен:** `projects/ui-kit-v2/src/rich-editor/lib/components/chat/rt-chat.component.spec.ts` — сценарий или прежний тест под новое поле
- **Файл добавлен:** `projects/ui-kit-v2/src/rich-editor/lib/components/chat/rt-chat.imports.ts` — поле-строка рядом со старым полем или его чтение
- **Файл добавлен:** `projects/ui-kit-v2/src/rich-editor/lib/components/chat/rt-chat.model.ts` — поле-строка рядом со старым полем или его чтение
- **Файл добавлен:** `projects/ui-kit-v2/src/rich-editor/lib/components/chat/stories/component/test-chat-matrix.component.ts` — витрина задаёт значок строкой, шаг 8.1
- **Файл добавлен:** `projects/ui-kit-v2/src/rich-editor/lib/components/chat/stories/component/test-chat-page.component.ts` — витрина задаёт значок строкой, шаг 8.1
- **Файл добавлен:** `projects/ui-kit-v2/src/rich-editor/lib/components/chat/stories/component/test-chat-scheduled.component.ts` — витрина задаёт значок строкой, шаг 8.1
- **Файл добавлен:** `projects/ui-kit-v2/src/showcase/stories/component/test-radius-surfaces.component.ts` — витрина задаёт значок строкой, шаг 8.1
- **Файл добавлен:** `projects/ui-kit-v2/src/showcase/templates/app-nav.items.ts` — витрина задаёт значок строкой, шаг 8.1
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/icon/rt-icon-glyph.logic.ts` — функция `rtModelGlyph` для строки от модели, первый круг ревью
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/dynamic-selector/CONTEXT.md` — описание называет порядок строки настроек и привязанного входа, первый круг ревью
- **Файл добавлен:** `projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/CONTEXT.md` — описание называет проверку строки от модели в блоках, первый круг ревью
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/toast/rt-toaster.component.spec.ts` — сценарий строки уведомления через шину, первый круг ревью
- **Первый круг ревью:** три роли, полный путь. Серьёзных находок нет, средних четыре, остальные низкие.
- **Исправлено в круге:** явный вход-имя выбора из списка, даже равный умолчанию, и явный `null` теперь сильнее строки настроек. Так требует правило описания, а сравнение с умолчанием его нарушало; находку дали все три роли.
- **Исправлено в круге:** строка от модели в блоках ссылки и источников берётся, только если это имя кита или имя вида лигатуры Material. Иначе шрифт печатал выдуманное имя буквами; случай витрины «значок вне набора — file» снова рисует `file`.
- **Исправлено в круге:** журнал кита получил раздел ломающих изменений: шесть пунктов стали типами-объединениями, и `extends`/`implements` на них не собираются. Там же исключения бокового меню, пункта меню и блоков чата, пустой `glyph` полосы действий.
- **Исправлено в круге:** пустой `dateGlyph` своего сообщения чата снимает значок, как у чужого. `IRtPageBar.Action` и `IRtServiceLogo.IconItem` снова только для чтения. `rtSideMenuItemGlyph` больше не выходит наружу: её зовёт только предупреждение.
- **Исправлено в круге:** тесты на строку перетаскивания избранного, на строку кнопки приглашения из настроек, на явный вход и на `glyph` уведомления через шину.
- **Исправлено в круге:** тест шины нашёл, что короткие методы `success`, `info`, `warning` и `error` не принимали `glyph`: `INotification.Options` выбирал поля списком без него. Поле добавлено в список.
- **Второй круг ревью:** нужен по ответу `review-path.mjs --round-two --serious 0`. Три роли закрыли находки первого круга, серьёзных и средних новых нет.
- **Исправлено во втором круге:** тест шины носил номер чужого сценария; ему дан новый сценарий SC-UKV-2239. Функция `rtModelGlyph` получила свой тест, блок источников — тест отказа, журнал называет функцию.
- **Списано во втором круге:** строчное имя без дефиса, которого нет в шрифте, проходит `rtModelGlyph` и печатается буквами. Списка знаков шрифта в дереве нет; описание и журнал называют этот остаток.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/icon/rt-icon-glyph.logic.spec.ts` — тест `rtModelGlyph`, второй круг ревью
- **Файл добавлен:** `projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/blocks/sources/rt-ai-chat-sources.component.spec.ts` — тест отказа строки от модели, второй круг ревью
- **Списано в круге:** узкое меню полосы страницы и вложенный список полосы действий рисуют строку только как имя кита. Это правило `rt-menu-item` до RT-3836; описание и журнал теперь его называют.
- **Списано в круге:** находка Angular Doctor о двух классах в файле трубы. Правило срабатывает на каждую трубу дерева с суффиксом `.pipe`, разделение файла число не снизит.
- **Списано в круге:** новые связи блоков `speed-menu` и `workspace-details` с входом значка. Это связи моделей с `TRtIconBy`, они названы строками «Связи» выше, проверка связей нарушений не даёт.

## Sessions

### 2026-12-08

- Разбор: три вопроса владельцу, ответы записаны. План: пять редакций по чтениям `goal-critic`, `product-strategist` и `qa-engineer`, `plan-red` с готовой записью, одобрение «Одобряю план RT-3872».

## Handover of the session

Put together by a hook before the compaction of the context (auto).

**Working tree:** /Users/olgakhutornaya/WebstormProjects/rt-tools
**Branch:** RT-3872-glyph-data-fields

### Where we stand at the minute of the compaction

- **State:** `этап-идёт`
- **Stage:** 8 of 8 — Пометки, потребители, журнал и пороги
- **Next step:** закрытие этапов — живая проверка на витрине и первый круг ревью
- **PR:** not open yet

The progress in full — `docs/tasks/RT-3872-glyph-data-fields/progress.md`; the plan lies next to it.

### Uncommitted

```
none
```

### Commits over the main branch

```
f26f4a96c fix(rt:ui-kit-v2): свой шаблон варианта группы переключателей в витрине рисует строку значка (RT-3872)
87447c680 chore(rt:ui-kit-v2): порог веса кита пересчитан после кругов ревью (RT-3872)
2ee71ae2b test(rt:ui-kit-v2): сценарий строки шины, тесты rtModelGlyph и блока источников после второго круга ревью (RT-3872)
87f41962e docs(rt:ui-kit-v2): ход работы называет описания, правленные в первом круге ревью (RT-3872)
9cd9617a2 chore(rt:agent-kit): истёкшие архивные записи сняты (RT-3872)
6268e2b6d fix(rt:ui-kit-v2): значки выбора из списка, блоков чата и журнал кита после первого круга ревью (RT-3872)
88764af4d docs(rt:ui-kit-v2): ход работы записывает живую проверку витрины (RT-3872)
194e09aab chore(rt:ui-kit-v2): пороги веса кита и Angular Doctor пересчитаны под трубы места значка (RT-3872)
7e68d49ca fix(rt:ui-kit-v2): труба значка бокового меню принимает пустое место значка (RT-3872)
4aa800939 docs(rt:ui-kit-v2): ход работы называет файлы вне плана и рост связей (RT-3872)
… and 128 more
```

Written by a hook before the compaction of the context. Everything standing here is checked
against the tree: a handover retells what was written and describes the minute it was put together.
