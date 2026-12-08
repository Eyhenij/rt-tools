# Progress

## Where we stand

- **State:** `этапы-кончились`
- **Stage:** 4 of 4 — пороги
- **Done:** этап 1 — слияние `5aefc30d1` главной в эпик, деление четырёх файлов коммитом `6143ac775`. Этап 2 — 37 номеров эпика перенесены, `check-specs` exit 0. Этап 3 — `rt-kbd` берёт `glyph`, тест SC-UKV-2220. Этап 4 — пороги пересчитаны. Живая проверка: jest кита 519 наборов, 5413 тестов зелёные; eslint всего кита после поправки `2408aa960` чист
- **Next step:** окно одобрения пересмотренного плана, затем набор перед отправкой и разбор папки
- **PR:** not open yet

## Steps

- [x] 1.1 Спека шторки выбора ищет кнопку сброса по `qa-dataid`, а не по классу
- [x] 1.2 Типы aside в файле модели
- [x] 1.3 Вложения ответа чата в своём классе
- [x] 1.4 Значки превью чата с ассистентом в модели
- [x] 1.5 Отметка строки мультивыбора в логике переключателей
- [x] 1.6 Коммит слияния ветки эпика
- [x] 2.1 37 номеров эпика перенесены на SC-UKV-2183…2219 в спеках и заголовках тестов
- [x] 3.1 `rt-kbd` получает вход `glyph`
- [x] 3.2 `icon` у `rt-kbd` помечен устаревшим
- [x] 3.3 Журнал кита называет `rt-kbd` в таблице «старый вход → новый»
- [x] 3.4 План эпика называет 40 старых входов для RT-3836
- [x] 4.1 Порог веса кита пересчитан
- [x] 4.2 Порог проверки Angular пересчитан

## Decisions along the way

- **Цена:** сверх плана — пересборка ветки от эпика вместо главной (432 файла вне плана), две поправки шторки и списка без знака по находкам живой проверки и первого круга, второй круг ревью по риску, правка двух сценариев хуков пакета правил, красных на этой машине и на чистой главной.
- **Отменено:** нет.
- **Без вида:** «Одобряю план RT-4034». Деление файлов и вход `glyph` у `rt-kbd` вид кита не меняют.
- **Поправка шторки `2408aa960` нового вида не вводит:** кнопка на `glyph` в шторке встаёт так же, как кнопка на `icon` по одобренным сценариям SC-UKV-2091 и SC-UKV-1998 (значком в шапку, без подписи). До поправки код главной её не узнавал, и она оставалась с подписью или уходила за «⋮». Вид кнопки на `icon` и без значка не меняется. Окно одобрения не открылось: текст плана прежний, одобрение на нём стоит. Владельцу это названо в чате и в описании PR.
- **Первый круг ревью результата, находки и что с ними:**
    - `enter` нет в шрифте Material Symbols (сверено со списком codepoints шрифта), а в список `RT_ICON_NO_FONT_SIGN` эпика оно не попало: имя пришло из главной. Под `font` `glyph="enter"` рисовал бы буквы. Исправлено: `enter` в списке, числа спеки и журнала 31 → 32, тест SC-UKV-2218 и случай `font` в SC-UKV-2220.
    - RT-3084 в плане эпика стояла «в работе» — исправлено на «влита».
    - Влитие PR squash'ем не сделает главную предком эпика. PR вливается только merge-коммитом, это стоит в описании PR, после влития признак проверяется `git merge-base --is-ancestor 5401e5af2 origin/RT-2863-ui-kit-v2-foundations`.
    - Отказ от сборки коммита слияния `5aefc30d1` отдельно: шесть файлов в нём со стороны эпика ссылаются на удалённое главной (`RtAsideMainAction`). С правками главной они длиннее 500 строк, и lint-staged отказал бы коммиту слияния, а деление внутри слияния сторож плана запрещает. Собирается каждый коммит после `6143ac775`; описание PR называет это для бисекта.
    - `projects/ui-kit-v2/src/lib/components/aside/rt-aside.component.ts` outgoing 15 → 16 — превышение плана «14 → 15»: план считал от главной, а в файле эпика на одну связь больше; задача добавила одну, как и обещала.
    - Отказ от своей спеки `rt-chat-reply-files.ts`: класс вынесен из компонента без смены поведения, его `drop`, `pick` и `remove` проверяют прежние тесты чата; рост порогов Angular Doctor (`missing-spec-file` +2, `prefer-signal-forms` +2, `filename-class-mismatch` +3) записан пересчётом.
    - Отказ от правки приведения `event.target as HTMLInputElement` в `rt-chat-reply-files.ts`: строка перенесена из компонента как есть, долг прежний.
    - Отказ от сокрытия `RT_AI_CHAT_PREVIEW_ICONS`: модель чата отдаётся из входа целиком, как и прочие её значения по умолчанию; вынос в отдельный файл ради одного имени дал бы файл без своей обязанности.
    - Рост части `form-control` в пороге веса (3684 → 5443 байт) пришёл со слиянием, задача `form-control` не правит; порог пересчитан по правилу.
- **Второй круг ревью и набор перед отправкой:** qa-engineer нашёл старое число 31 в `README.md` и `ICONS.md` кита. Набор, остановленный ради правки, успел показать ещё три красных шага:
    - `check:unused`: тест кнопки из главной импортировал модель по старому пути, а эпик перенёс её в `models/`;
    - `check:kit-weight`: часть `icon` выросла на 8 байт от имени `enter` в списке, порог переписан;
    - `check-kit-approval`: строка «Без вида» стояла только в ходе работы, теперь она лежит в `approvals.md`.
- **Файл добавлен:** `projects/ui-kit-v2/README.md` — число имён без знака в шрифте 31 → 32 (второй круг ревью)
- **Файл добавлен:** `projects/ui-kit-v2/ICONS.md` — число имён без знака в шрифте 31 → 32 (второй круг ревью)
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/button/rt-button-place-look.spec.ts` — модель кнопки из `models/`, куда её перенёс эпик (набор перед отправкой)
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/aside/stories/component/test-aside.component.ts` — типы aside из `rt-aside.model.ts`. Набор перед отправкой нашёл это проверкой типов: файлы витрины jest не собирает, а шаг 1.2 перевёл только импорты из спеки и матрицы.
- **Набор перед отправкой: сценарии хуков пакета правил из главной красные на этой машине, и на чистой `5401e5af2` тоже.** Правило дерева требует, чтобы сценарии задавали настройки git сами, а не брали их с машины. Здесь не задавали в двух местах:
    - `approval-holds.test.sh` вызывал `git rebase` без своего имени автора: у машины нет глобального имени, rebase падал, и с ним краснели ещё 9 проверок;
    - `plan-claims.test.sh` искал в журнале производительности git строку `git command: git grep`, а git от Apple пишет полный путь к программе.

  Обе правки — по строке; сценарии 50/50 и 84/84, в том числе в чистом окружении. Без них набор этой ветки зелёным не станет.
- **Файл добавлен:** `projects/agent-kit/tests/approval-holds.test.sh` — rebase сценария с именем автора сценария (набор перед отправкой)
- **Файл добавлен:** `projects/agent-kit/tests/plan-claims.test.sh` — счёт вызовов git grep при полном пути к git (набор перед отправкой)
- **Отказ от правки падежа в `projects/ui-kit-v2/ICONS.md`:** «кроме имён…: с дефисом, с заглавной буквой и 32 имён без знака» — родительный падеж от «кроме имён», как и прежнее «31 имени». Замечание qa-engineer второго круга.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/aside/rt-aside-sheet-actions-place.spec.ts` — кнопка подвала на `glyph` встаёт значком в шапку, тест SC-UKV-1998 (красный на коде до `2408aa960`)
- **Свои места `rt-kbd` в ките остаются на `icon`:** очередь ввода чата с ассистентом и матрица кнопок витрины. После того как `enter` вошло в список имён без знака в шрифте, `glyph="enter"` и `icon="enter"` рисуют одно и то же при обеих стратегиях. Места всё равно переводит RT-3836, вместе с остальными старыми входами кита: так одна задача снимает вход и его места, и план эпика их называет.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/icon/rt-icon-glyph.logic.ts` — `enter` в списке имён без знака в шрифте (находка первого круга ревью)
- **Ветка пересобрана от эпика:** её первые коммиты стояли на главной, и проверка расхождения с планом читала весь эпик как файлы задачи. Теперь первый коммит — слияние главной `5401e5af2` в эпик `38527d9b3`. Четыре компонента выше 500 строк и две перенесённые эпиком модели в нём взяты со стороны эпика. Их правки главной и деление идут следующим коммитом ветки. Итоговое дерево совпадает с прежним байт в байт. План называет каталоги, а проверка засчитывает только точные пути: файлы задачи названы ниже.
- **Отказ от места в строке «Модули» для `projects/ui-kit-v2/src/lib/components/aside/rt-aside.model.ts`:** файл несёт два типа, `TRtAsideSize` и `TRtAsideContentLayout`, и строка плана называет их словами после пути, без одного символа через двоеточие.
- `projects/ui-kit-v2/src/lib/components/multiselect/rt-multiselect.component.ts` outgoing 19 → 20 — превышение: главная принесла шторку выбора `RtMultiselectSheet`, её импорт пришёл в компонент коммитом после слияния.
- `projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/rt-ai-chat.component.ts` outgoing 9 → 11 — превышение: главная принесла плашку сбоя `RtAiChatFailureComponent` и строки ленты `rtAiChatThreadRows`, их импорты пришли в компонент коммитом после слияния.
- **Файл добавлен:** `docs/specs/ui-kit-v2/icon-single-input/implementation.md` — номера сценариев эпика перенесены на SC-UKV-2183…2219 (шаг 2.1), сценарий SC-UKV-2220 (шаг 3.1)
- **Файл добавлен:** `docs/specs/ui-kit-v2/icon-single-input/scenarios.md` — номера сценариев эпика перенесены на SC-UKV-2183…2219 (шаг 2.1), сценарий SC-UKV-2220 (шаг 3.1)
- **Файл добавлен:** `docs/specs/ui-kit-v2/icon-single-input/spec.md` — номера сценариев эпика перенесены на SC-UKV-2183…2219 (шаг 2.1), строка `rt-kbd` в таблице входов (шаг 3.1)
- **Файл добавлен:** `docs/specs/ui-kit-v2/scenarios.md` — номера сценариев эпика перенесены на SC-UKV-2183…2219 (шаг 2.1)
- **Файл добавлен:** `docs/specs/ui-kit-v2/shared-models/implementation.md` — номера сценариев эпика перенесены на SC-UKV-2183…2219 (шаг 2.1)
- **Файл добавлен:** `docs/specs/ui-kit-v2/shared-models/scenarios.md` — номера сценариев эпика перенесены на SC-UKV-2183…2219 (шаг 2.1)
- **Файл добавлен:** `docs/specs/ui-kit-v2/toggle-field-state/implementation.md` — номера сценариев эпика перенесены на SC-UKV-2183…2219 (шаг 2.1)
- **Файл добавлен:** `docs/specs/ui-kit-v2/toggle-field-state/scenarios.md` — номера сценариев эпика перенесены на SC-UKV-2183…2219 (шаг 2.1)
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/action-bar/rt-action-bar-holder.component.spec.ts` — заголовки тестов с перенесёнными номерами сценариев (шаг 2.1)
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/aside/index.ts` — правки главной и деление файла до 500 строк после коммита слияния (шаг 1.2)
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/aside/rt-aside.component.html` — правки главной после коммита слияния (шаг 1.2)
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/aside/rt-aside.component.spec.ts` — импорт типов из модели aside (шаг 1.2)
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/aside/rt-aside.component.ts` — правки главной и деление файла до 500 строк после коммита слияния (шаг 1.2)
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/aside/stories/component/test-aside-matrix.component.ts` — импорт типов из модели aside (шаг 1.2)
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/button/CONTEXT.md` — пример `rt-kbd` на входе `glyph` (шаг 3.1)
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/button/kbd/rt-kbd.component.html` — вход `glyph` у `rt-kbd` (шаг 3.1)
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/button/kbd/rt-kbd.component.spec.ts` — тест SC-UKV-2220 (шаг 3.1)
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/dynamic-selector/rt-dynamic-selector-icons.base.spec.ts` — заголовки тестов с перенесёнными номерами сценариев (шаг 2.1)
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/form-control/rt-field-control.bounds.spec.ts` — заголовки тестов с перенесёнными номерами сценариев (шаг 2.1)
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/form-control/rt-field-control.forms.spec.ts` — заголовки тестов с перенесёнными номерами сценариев (шаг 2.1)
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/form-control/rt-field-control.spec.ts` — заголовки тестов с перенесёнными номерами сценариев (шаг 2.1)
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/icon/rt-icon-glyph.logic.spec.ts` — заголовки тестов с перенесёнными номерами сценариев (шаг 2.1)
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/icon/rt-icon-place.logic.spec.ts` — заголовки тестов с перенесёнными номерами сценариев (шаг 2.1)
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/icon/rt-icon-places.spec.ts` — заголовки тестов с перенесёнными номерами сценариев (шаг 2.1)
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/menu/rt-menu-item.component.spec.ts` — заголовки тестов с перенесёнными номерами сценариев (шаг 2.1)
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/multiselect/rt-multiselect.component.html` — правки главной после коммита слияния (шаг 1.5)
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/multiselect/rt-multiselect.component.ts` — правки главной и деление файла до 500 строк после коммита слияния (шаг 1.5)
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/pagination/rt-pagination.component.spec.ts` — заголовки тестов с перенесёнными номерами сценариев (шаг 2.1)
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/speed-menu/rt-speed-menu.component.spec.ts` — заголовки тестов с перенесёнными номерами сценариев (шаг 2.1)
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/table/rt-table.component.spec.ts` — заголовки тестов с перенесёнными номерами сценариев (шаг 2.1)
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/models/rt-button.model.ts` — правки главной в модели, которую эпик перенёс в `models/`, коммитом после слияния `6143ac775`
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/models/rt-icon-names.ts` — правки главной в модели, которую эпик перенёс в `models/`, коммитом после слияния `6143ac775`
- **Находка живой проверки — eslint всего кита, 23 ошибки слияния:** код шторки из главной узнавал кнопку со значком по устаревшему `icon`, и кнопка на `glyph` в шторке оставалась с подписью; тест отметки в шторке выбора из главной искал узлы по CSS-классам. Признак готовности плана «набор перед отправкой зелёный» требует поправки здесь: коммит `2408aa960`, тест SC-UKV-2091 дополнен кнопкой на `glyph` и краснеет на прежнем коде.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/aside/footer/rt-aside-footer.component.ts` — значок кнопки подвала считается и по `glyph` (находка живой проверки)
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/aside/header/rt-aside-header.component.ts` — значок кнопки шапки считается и по `glyph` (находка живой проверки)
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/aside/header/rt-aside-header-sheet-actions-look.spec.ts` — кнопка на `glyph` в тесте SC-UKV-2091 (находка живой проверки)
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/select/rt-select-sheet-pick.spec.ts` — поиск узлов по тегу, `qa-dataid` и `aria-selected` вместо классов (находка живой проверки)
- `projects/ui-kit-v2/src/lib/components/aside/footer/rt-aside-footer.component.ts` outgoing 5 → 6 — превышение: импорт `rtGlyphPlace` из входа значка, чтобы считать значок кнопки так же, как она его рисует.
- `projects/ui-kit-v2/src/lib/components/aside/header/rt-aside-header.component.ts` outgoing 12 → 13 — превышение: импорт `rtGlyphPlace` из входа значка, чтобы считать значок кнопки так же, как она его рисует.
- `projects/ui-kit-v2/src/lib/components/button/kbd/rt-kbd.component.ts` outgoing 0 → 3 — превышение: файл пришёл из главной, в эпике его не было; вход `glyph` добавил `rtIconPlace` из того же входа значка, новых связей не прибавил.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/models/rt-shared-models.spec.ts` — заголовки тестов с перенесёнными номерами сценариев (шаг 2.1)
- **Файл добавлен:** `projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/rt-ai-chat.component.html` — правки главной после коммита слияния (шаг 1.4)
- **Файл добавлен:** `projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/rt-ai-chat.component.ts` — правки главной и деление файла до 500 строк после коммита слияния (шаг 1.4)
- **Файл добавлен:** `projects/ui-kit-v2/src/rich-editor/lib/components/chat/rt-chat-icon-places.spec.ts` — заголовки тестов с перенесёнными номерами сценариев (шаг 2.1)
- **Файл добавлен:** `projects/ui-kit-v2/src/rich-editor/lib/components/chat/rt-chat.component.html` — правки главной после коммита слияния (шаг 1.3)
- **Файл добавлен:** `projects/ui-kit-v2/src/rich-editor/lib/components/chat/rt-chat.component.ts` — правки главной и деление файла до 500 строк после коммита слияния (шаг 1.3)

## Handover of the session

Put together by a hook before the compaction of the context (auto).

**Working tree:** /Users/olgakhutornaya/WebstormProjects/rt-tools
**Branch:** RT-4034-epic-main-merge

### Where we stand at the minute of the compaction

- **State:** `этапы-кончились`
- **Stage:** 4 of 4 — пороги
- **Next step:** окно одобрения пересмотренного плана, затем набор перед отправкой и разбор папки
- **PR:** not open yet

The progress in full — `docs/tasks/RT-4034-epic-main-merge/progress.md`; the plan lies next to it.

### Uncommitted

```
none
```

### Commits over the main branch

```
f23712ad9 test(rt:agent-kit): сценарии отметки плана и заявлений плана не берут настройки git с машины (RT-4034)
0f826144d fix(rt:ui-kit-v2): витрина шторки берёт типы aside из файла модели (RT-4034)
c6a182767 fix(rt:ui-kit-v2): числа имён без знака, путь модели кнопки и порог веса после второго круга ревью (RT-4034)
7e13adbc2 docs: просроченные записи архива убраны (RT-4034)
f953c9637 fix(rt:ui-kit-v2): значок enter по стратегии font рисуется рисунком кита после первого круга ревью (RT-4034)
485556df5 test(rt:ui-kit-v2): кнопка подвала на glyph встаёт значком в шапку шторки (RT-4034)
1d8d41d35 docs(rt:ui-kit-v2): ход слияния — живая проверка, находка шторки, связи и состояние после пересборки (RT-4034)
2408aa960 fix(rt:ui-kit-v2): шторка панели узнаёт значок кнопки и по входу glyph, тест отметки в шторке выбора без поиска по классу (RT-4034)
2da59a44c docs(rt:ui-kit-v2): план эпика называет места rt-kbd на старом входе для RT-3836 (RT-4034)
c7750c687 docs(rt:ui-kit-v2): рост связей двух компонентов от правок главной назван (RT-4034)
… and 90 more
```

Written by a hook before the compaction of the context. Everything standing here is checked
against the tree: a handover retells what was written and describes the minute it was put together.
