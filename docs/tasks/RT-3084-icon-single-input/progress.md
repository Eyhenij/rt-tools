# Progress

## Where we stand

- **State:** `этап-идёт`
- **Stage:** 2 of 3 — новые входы компонентов
- **Done:** этап 1 — логика места иконки, 31 имя без знака в шрифте, пометка `name` у `rt-icon`
- **Next step:** шаг 2.1 — история четырёх полей с иконкой начала и её эталоны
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
- [>] 3.1 Добавить историю «один глиф в разных местах» при двух стратегиях со своим эталоном, перевести истории витрины, описания компонентов и девять файлов приложений на новые входы, замерить в браузере SC-UKV-2112 и SC-UKV-2113 под base и material и записать числа в ход
- [ ] 3.2 Влить договорённость в спеку значка, записать таблицу «старый вход → новый» и списки имён в журнал кита и README, вписать снятие 38 входов в карточку RT-3836 и план эпика, пересчитать пороги

## Decisions along the way

- **Рабочее дерево — эта копия, ветка от ветки эпика `RT-2863-ui-kit-v2-foundations`.** Affected stage of the plan: 1.
- **Начато до слияния RT-3746 по слову владельца «чего ждеш?»; кто вливается вторым, переносит правки общих компонентов.** Affected stage of the plan: 2.
- **`projects/ui-kit-v2/src/lib/components/icon/rt-icon-glyph.logic.ts` превышение: 86 строк вместо 70 — форматтер ставит каждое из 31 имени без знака в шрифте на свою строку, список держится рядом с правилом, которое его читает.** Affected stage of the plan: 1.
- **2026-12-02. Проверки шагов 2.1 и 3.1 заменены сверкой своих историй витрины; сверка всей витрины идёт отдельно, перед ревью и в наборе перед отправкой.** После правки `rt-icon` она снимает 1289 кадров за 13,5 минуты, а движок меряет шаг с пределом 540 с. Прогон до замены: 1289 из 1289 снимков совпали. Владелец выбрал: «Сузить две проверки (Recommended)»; правка плана после коммита движком отказана, замена записана строками ниже. Affected stage of the plan: 2, 3.
- **Проверка шага 2.1 заменена:** `ls projects/ui-kit-v2/.storybook/__snapshots__/molecules-forms-select--start-icon.png && node tools/visual-gate.mjs ui-kit-v2 'select-start-icon'` → exit 0 · слово владельца: «Сузить две проверки (Recommended)»
- **Проверка шага 3.1 заменена:** `grep -q "Замер SC-UKV-2112:" docs/tasks/RT-3084-icon-single-input/progress.md && ! grep -rqE '\b(icon|iconLeft|iconRight|emptyIcon|closeIcon|prevIcon|nextIcon|iconOn|iconOff|fieldIcon|iconEnd|chooseIcon|loadingIcon)=|\[(icon|iconLeft|emptyIcon|closeIcon|iconEnd)\]=' apps libs --include='*.html' && node tools/visual-gate.mjs ui-kit-v2 'icon-one-glyph'` → exit 0 · слово владельца: «Сузить две проверки (Recommended)»
- **Чтение своего устаревшего входа внутри компонента — точечное отключение `sonarjs/deprecation` с причиной: старый вход рисует до RT-3836, правило TypeScript дерева разрешает такое отключение.** Affected stage of the plan: 1.

## Sessions

### 2026-12-02

- RT-2882 влита в ветку эпика, RT-3084 взята: разбор, договорённость, план.
- Договорённость прочитана `spec-critic`: блокирующих 2, серьёзных 6, мелких 7. Взяты все: прежние входы-глифы и имена без пары рисуют как сейчас, пустая строка по месту, чаты в таблице, порядок настроек через умолчание старого входа, свойства иконки поля названы, минорная версия.
- План одобрен владельцем: «Одобряю план».
- План прочитан `goal-critic` и `product-strategist`: блокирующих 1, серьёзных 10, мелких 9. Взяты все: порядок сценариев поля после входа `startGlyph`, 31 имя без знака в шрифте (список знаков Material Symbols Outlined), токены поля в семантическом слое без сдвига подписи, классы хоста от нового входа, эталоны полей до правки, базовый класс вместо `hostDirectives`, предел `rt-ai-chat`, девять файлов приложений, истории витрины, перенос признака карточки в RT-3836.
- План после правок одобрен владельцем выбором: «Одобряю план RT-3084 (Recommended)».

## Handover of the session

Put together by a hook before the compaction of the context (auto).

**Working tree:** /Users/olgakhutornaya/WebstormProjects/rt-tools
**Branch:** RT-3084-icon-single-input

### Where we stand at the minute of the compaction

- **State:** `этап-идёт`
- **Stage:** 2 of 3 — новые входы компонентов
- **Next step:** шаг 2.1 — история четырёх полей с иконкой начала и её эталоны
- **PR:** not open yet

The progress in full — `docs/tasks/RT-3084-icon-single-input/progress.md`; the plan lies next to it.

### Uncommitted

```
none
```

### Commits over the main branch

```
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
33a97d571 docs(rt:ui-kit-v2): ход задачи о тестах после второго круга (RT-2882)
791895b12 test(rt:ui-kit-v2): правило линтера и тесты после второго круга ревью (RT-2882)
aa1499f04 chore: убраны записи архива старше недели (RT-2882)
2ba300743 test(rt:ui-kit-v2): тесты и правило линтера после первого круга ревью (RT-2882)
22338ee0a docs(rt:ui-kit-v2): замеры витрины и веса (RT-2882)
7b0be5c16 chore(rt:ui-kit-v2): порог Angular Doctor после новых тестов (RT-2882)
7ae448507 docs(rt:ui-kit-v2): сценарии меню, журнал и вес кита (RT-2882)
```

Written by a hook before the compaction of the context. Everything standing here is checked
against the tree: a handover retells what was written and describes the minute it was put together.
