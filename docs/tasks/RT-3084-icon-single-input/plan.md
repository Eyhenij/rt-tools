# Plan

**Task:** RT-3084 · **Branch:** RT-3084-icon-single-input
**Spec:** `docs/specs/ui-kit-v2/proposed/icon-single-input/`

## Points

- **A:** иконку компонента кита задают три способа: имя кита (`IRtIcon.Name`, 38 входов), глиф (`glyph` у шести компонентов) и строка без типа (`rtButton`, `rt-speed-menu`, `rt-image-upload`); префикс поля и кнопка-значок с одним глифом `history` под стратегией `font` рисуют разное; 31 имя кита без знака в шрифте под `font` рисуется текстом; размер и цвет префикса поля зашиты в шаблон
- **This task reaches:** у каждого места иконки есть вход типа `string`, названный от `glyph`; он рисуется по стратегии приложения; новый вход побеждает старый, прежние входы-глифы уступают имени кита, как сейчас; старые входы рисуют как прежде и помечены устаревшими; имя кита без знака в шрифте рисуется рисунком кита; размер и цвет иконки поля — токены кита. Признак карточки «ни у одного компонента нет входа типа `IRtIcon.Name`» этой задачей не выполняется: по слову владельца старые входы держатся до RT-3836, и её карточка получает этот признак и список 38 входов
- **Sign:** тесты SC-UKV-2103…2110 и SC-UKV-2114…2121 зелёные; замеры SC-UKV-2112 и SC-UKV-2113 под пресетами base и material записаны в ход; SC-UKV-2109 находит пометку устаревания у каждого старого входа таблицы договорённости; снимки витрины, в том числе четырёх полей с иконкой начала, совпали с эталонами, снятыми до правки; видит разработчик приложения на ките
- **Milestone G of the epic:** RT-2863, точка F плана `docs/plans/ui-kit-v2-foundations.md`
- **Metric:** нет: человек за экраном разницы не видит, меняется вход для разработчика

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | `projects/ui-kit-v2/src/lib/components/icon/rt-icon-place.logic.ts:rtIconPlace` — решает, что место передаёт значку: старый вход — в `name`, новый — в `glyph`; новый, если задан, побеждает; пустая строка — нет значка там, где старый вход берёт `null`, иначе «не задан»; `projects/ui-kit-v2/src/lib/components/icon/rt-icon-glyph.logic.ts:resolveIconGlyph` — по `font` рисует рисунком кита ещё и 31 имя без знака в шрифте; `projects/ui-kit-v2/src/lib/components/dynamic-selector/rt-dynamic-selector-icons.base.ts:RtDynamicSelectorIconsBase` — старые и новые входы иконок выбора из списка и динамического поля в одном базовом классе между `RtFormControlBase` и двумя компонентами |
| Dependencies | компоненты → вход `@rt-tools/ui-kit-v2/icon` (`rtIconPlace`, `rt-icon`); `rt-icon` → `rt-icon-glyph.logic.ts`; логика места не импортирует ни компоненты, ни `rt-icon`; выбор из списка и динамическое поле → базовый класс иконок → `RtFormControlBase` |
| Coupling | `projects/ui-kit-v2/src/lib/components/icon/rt-icon-place.logic.ts` outgoing 0 → 1; `projects/ui-kit-v2/src/lib/components/icon/index.ts` outgoing 11 → 12; `projects/ui-kit-v2/src/lib/components/dynamic-selector/rt-dynamic-selector-icons.base.ts` outgoing 0 → 3; `projects/ui-kit-v2/src/lib/components/dynamic-selector/rt-dynamic-selector.component.ts` outgoing 14 → 15; `projects/ui-kit-v2/src/lib/components/dynamic-selector/dynamic-input/rt-dynamic-input.component.ts` outgoing 12 → 13; cycles none; imports past the entry none |
| Patterns | Information Expert — `rt-icon-place.logic.ts:rtIconPlace`: правило «новый вход побеждает, пустая строка по месту» решает одна функция, тридцать мест её вызывают и от её результата ставят классы хоста; dropped: условие в шаблоне каждого компонента. Template Method — `rt-dynamic-selector-icons.base.ts:RtDynamicSelectorIconsBase`: шесть входов общие у двух компонентов и остаются членами их классов, а `rt-dynamic-selector.component.ts` (481 строка) иначе выходит за 500; dropped: `hostDirectives` — входы ушли бы из класса компонента, и обращение `component.clearIcon()` у потребителя перестало бы собираться |
| Terms | место иконки, новый вход, старый вход, иконка начала и конца поля, имя кита без пары, имя без знака в шрифте — в терминах договорённости; в словарь дерева не идут: живут в спеке кита |
| Input | от приложения: глиф имени кита с парой (`history`), без пары с дефисом (`calendar-2`), строчное со знаком в шрифте (`info`) и без знака (`users`), глиф не из кита (`pets`), пустая строка, `null`, пустой список; старый вход вместе с новым и без; прежний вход-глиф вместе с именем кита; стратегии `map-first` и `font`. SC-UKV-2116, SC-UKV-2118, `projects/ui-kit-v2/src/lib/components/icon/rt-icon-place.logic.spec.ts`; SC-UKV-2103…2109, SC-UKV-2114, SC-UKV-2115, SC-UKV-2119, SC-UKV-2120, SC-UKV-2121, `projects/ui-kit-v2/src/lib/components/icon/rt-icon-places.spec.ts`; SC-UKV-2110, `projects/ui-kit-v2/src/lib/components/dynamic-selector/rt-dynamic-selector-icons.base.spec.ts`; SC-UKV-2117, `projects/ui-kit-v2/src/lib/components/menu/rt-menu-item.component.spec.ts`; SC-UKV-2112, SC-UKV-2113 — замер вычисленных стилей на витрине под base и material. Отказа нет: любая строка — законный глиф |
| Bounds | ни один вход не меняет тип и не снимается, члены классов компонентов остаются; умолчания мест и значения настроек кита остаются на старых входах; старый вход рисует как прежде при обеих стратегиях; прежние входы-глифы уступают имени кита, как сейчас; `glyph` пункта меню рисует как прежде; отступ подписи полей прежний; `rt-input` держит свои `--rt-input-icon-size` и `--rt-input-icon-color`; ключи и записи настроек людей не трогаются; поля данных с иконкой и два поля иконок настроек кита не правятся |
| Priority | неизменность вида у приложений выше краткости: старый вход и умолчание рисуют прежнее, даже ценой двух входов на место до RT-3836. Одно исключение — 31 имя без знака в шрифте под `font`: сейчас там стоит текст вместо значка, после задачи рисунок кита |
| Budget | `projects/ui-kit-v2/src/lib/components/icon/rt-icon-place.logic.ts` up to 60 lines; `projects/ui-kit-v2/src/lib/components/icon/rt-icon-glyph.logic.ts` up to 70 lines; `projects/ui-kit-v2/src/lib/components/dynamic-selector/rt-dynamic-selector-icons.base.ts` up to 120 lines; `projects/ui-kit-v2/src/lib/components/dynamic-selector/rt-dynamic-selector.component.ts` up to 481 lines; `projects/ui-kit-v2/src/lib/components/multiselect/rt-multiselect.component.ts` up to 500 lines; `projects/ui-kit-v2/src/lib/components/table/rt-table.component.ts` up to 500 lines; `projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/rt-ai-chat.component.ts` up to 500 lines; `projects/ui-kit-v2/src/styles/_semantic.scss` plus 2; new code files: 7; new dependencies: 0 |

Семь новых файлов: логика места иконки и её тест, базовый класс иконок выбора из списка и его тест, тест мест иконки, история витрины «один глиф в разных местах», история четырёх полей с иконкой начала. У `rt-ai-chat.component.ts` 498 строк: описания двух входов превью сводятся к одной строке каждое.

## Файлы кита без смены вида

Каждый файл получает новый вход и пометку устаревания у старого; без нового входа компонент рисует то же, что до задачи. У выбора из списка, мультивыбора, автодополнения и числового поля размер и цвет иконки читаются из токенов `--rt-field-icon-size` и `--rt-field-icon-color`; их умолчания в семантическом слое равны шагу `sm` значка и цвету `muted`, отступ подписи прежний. Единственная смена вида — 31 имя кита без знака в шрифте под `font`: вместо текста рисуется рисунок кита.

- `projects/ui-kit-v2/src/lib/components/icon/rt-icon.component.ts`
- `projects/ui-kit-v2/src/lib/components/icon-button/rt-icon-button.component.ts`
- `projects/ui-kit-v2/src/lib/components/empty-state/rt-empty-state.component.ts`
- `projects/ui-kit-v2/src/lib/components/tabs/rt-tab.directive.ts`
- `projects/ui-kit-v2/src/lib/components/menu/rt-menu-item.component.ts`, `projects/ui-kit-v2/src/lib/components/menu/rt-menu.component.ts` и их шаблоны
- `projects/ui-kit-v2/src/lib/components/tag/rt-tag.component.ts`, `projects/ui-kit-v2/src/lib/components/message/rt-message.component.ts`, `projects/ui-kit-v2/src/lib/components/notifications-bell/rt-notifications-bell.component.ts` и их шаблоны
- `projects/ui-kit-v2/src/lib/components/button/rt-button.directive.ts` — значок рисуется в коде; `loadingGlyph` читается в эффекте перерисовки рядом с `loadingIcon`
- `projects/ui-kit-v2/src/lib/components/speed-menu/rt-speed-menu.component.ts`, `projects/ui-kit-v2/src/lib/components/image-upload/rt-image-upload.component.ts` и их шаблоны
- `projects/ui-kit-v2/src/lib/components/input/rt-input.component.ts`, `projects/ui-kit-v2/src/lib/components/select/rt-select.component.ts`, `projects/ui-kit-v2/src/lib/components/multiselect/rt-multiselect.component.ts`, `projects/ui-kit-v2/src/lib/components/autocomplete/rt-autocomplete.component.ts`, `projects/ui-kit-v2/src/lib/components/input-number/rt-input-number.component.ts`, их шаблоны и стили; классы хоста «с иконкой начала» строятся от результата `rtIconPlace`
- `projects/ui-kit-v2/src/lib/components/pagination/rt-pagination.component.ts`, `projects/ui-kit-v2/src/lib/components/toggle-switch/rt-toggle-switch.component.ts`, `projects/ui-kit-v2/src/lib/components/inline-edit/rt-inline-edit.component.ts` и их шаблоны
- `projects/ui-kit-v2/src/lib/components/table/rt-table.component.ts`, `projects/ui-kit-v2/src/lib/components/tree/rt-tree.component.ts`, `projects/ui-kit-v2/src/lib/components/draggable-tree/rt-draggable-tree.component.ts`, `projects/ui-kit-v2/src/lib/components/tree-selector/rt-tree-selector.component.ts`, `projects/ui-kit-v2/src/lib/components/aside/rt-aside.component.ts` и их шаблоны
- `projects/ui-kit-v2/src/lib/components/action-bar/rt-action-bar.component.ts`, `projects/ui-kit-v2/src/lib/components/action-bar/rt-action-bar-holder.component.ts` и их шаблоны
- `projects/ui-kit-v2/src/lib/components/dynamic-selector/rt-dynamic-selector.component.ts`, `projects/ui-kit-v2/src/lib/components/dynamic-selector/dynamic-input/rt-dynamic-input.component.ts`, `projects/ui-kit-v2/src/lib/components/dynamic-selector/rt-dynamic-selector-parts.model.ts`, `projects/ui-kit-v2/src/lib/components/dynamic-selector/list/rt-dynamic-selector-list.component.html` и шаблоны компонентов
- `projects/ui-kit-v2/src/lib/components/thread-list/rt-thread-list.component.ts` и его шаблон
- `projects/ui-kit-v2/src/rich-editor/lib/components/chat/rt-chat.component.ts`, `projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/rt-ai-chat.component.ts` и их шаблоны
- `projects/ui-kit-v2/src/styles/_semantic.scss`

## Файлы приложений дерева

Переводятся на новые входы; все приложения на `map-first`, имена — имена кита, вид не меняется.

- `apps/auth-example-admin/src/app/records/records.page.html`
- `libs/message-bus-admin/common/core/ui/src/lib/list-page/admin-list-page.component.html`
- `libs/message-bus-admin/common/container/feature/src/lib/admin-no-sections.component.html`
- `libs/message-bus-admin/invites/feature/list/src/lib/admin-invites-list.component.html`
- `libs/message-bus-admin/usage/feature/list/src/lib/admin-usage-list.component.html`
- `libs/message-bus-admin/usage/feature/sessions-aside/src/lib/admin-usage-sessions-aside.component.html`
- `libs/message-bus-admin/postmortems/feature/details-aside/src/lib/admin-postmortem-details-aside.component.html`
- `libs/message-bus-admin/proposals/feature/details-aside/src/lib/admin-proposal-details-aside.component.html`
- `libs/message-bus-admin/summaries/feature/details-aside/src/lib/admin-month-record-details-aside.component.html`

## Task footprint

| What | Where |
| --- | --- |
| Specs (правится) | `docs/specs/ui-kit-v2/icon-material-names/spec.md`, `docs/specs/ui-kit-v2/icon-material-names/implementation.md`, `docs/specs/ui-kit-v2/icon-material-names/scenarios.md` |
| Laws | `docs/constitution/frontend-application.md`, `docs/constitution/code-structure.md` |
| Rules | `.claude/skills/component-structure/`, `.claude/skills/typescript-conventions/`, `.claude/skills/kit-approval/`, `.claude/skills/rt-tools-storybook/`, `.claude/skills/rt-tools-styling/` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/`, `projects/ui-kit-v2/src/rich-editor/lib/components/`, `projects/ui-kit-v2/src/styles/`, `apps/auth-example-admin/src/app/records/`, `libs/message-bus-admin/` |
| Thresholds | `tools/kit-weight-threshold.json`, `tools/ngdoctor-threshold.json` |
| Texts (правится) | `projects/ui-kit-v2/CHANGELOG.md`, `projects/ui-kit-v2/README.md`, `docs/plans/ui-kit-v2-foundations.md` |

## What counts as done

- У каждого места иконки из таблицы договорённости есть новый вход; старый помечен устаревшим с именем нового входа и RT-3836.
- Префикс `rt-select` и `rt-icon-button` с глифом `history` рисуют одно и то же при `map-first` и при `font`.
- Без нового входа компоненты рисуют прежнее: снимки витрины, в том числе четырёх полей с иконкой начала под base и material, совпали с эталонами, снятыми до правки.
- Прежние входы-глифы уступают имени кита, как сейчас: SC-UKV-540, SC-UKV-545 и SC-UKV-2119 зелёные.
- Журнал кита несёт таблицу «старый вход → новый» со всеми новыми входами и списки имён без знака и со знаком; истории витрины, описания компонентов и девять файлов приложений дерева на новых входах.
- Карточка RT-3836 и план эпика несут снятие 38 старых входов и признак карточки RT-3084.
- Полный набор зелёный, ревью прочитано.

## Stages

### 1. Логика места иконки и `rt-icon`

- **Steps:**
    1. Написать `rtIconPlace`: новый вход побеждает, пустая строка по месту; SC-UKV-2116, SC-UKV-2118
       Check: `grep -q "SC-UKV-2116" projects/ui-kit-v2/src/lib/components/icon/rt-icon-place.logic.spec.ts && grep -q "SC-UKV-2118" projects/ui-kit-v2/src/lib/components/icon/rt-icon-place.logic.spec.ts && pnpm exec jest -c projects/ui-kit-v2/jest.config.ts --maxWorkers=2 rt-icon-place.logic` → exit 0
    2. Рисовать рисунком кита 31 имя без знака в шрифте, пометить `name` у `rt-icon` устаревшим и написать тест мест иконки SC-UKV-2105, SC-UKV-2115, SC-UKV-2119, SC-UKV-2120
       Check: `grep -q "SC-UKV-2105" projects/ui-kit-v2/src/lib/components/icon/rt-icon-places.spec.ts && grep -q "SC-UKV-2115" projects/ui-kit-v2/src/lib/components/icon/rt-icon-places.spec.ts && grep -q "SC-UKV-2119" projects/ui-kit-v2/src/lib/components/icon/rt-icon-places.spec.ts && grep -q "SC-UKV-2120" projects/ui-kit-v2/src/lib/components/icon/rt-icon-places.spec.ts && grep -q "@deprecated" projects/ui-kit-v2/src/lib/components/icon/rt-icon.component.ts && pnpm exec jest -c projects/ui-kit-v2/jest.config.ts --maxWorkers=2 'rt-icon-places|rt-icon-glyph'` → exit 0
- **Readiness sign:** тесты значка зелёные, SC-UKV-540, SC-UKV-545 и SC-UKV-774 держат прежнее обещание
- **Verified by:** `pnpm exec jest -c projects/ui-kit-v2/jest.config.ts --maxWorkers=2 components/icon` — «Tests: … passed» без «failed»

### 2. Новые входы компонентов

- **Steps:**
    1. Добавить в витрину историю четырёх полей с `iconLeft` под пресетами base и material и снять её эталоны до правки полей
       Check: `ls projects/ui-kit-v2/.storybook/__snapshots__/molecules-forms-select--start-icon.png && node tools/visual-gate.mjs ui-kit-v2 'select-start-icon'` → exit 0
    2. Добавить входы `glyph` у `rt-menu`, `rt-tag`, `rt-message`, `rt-notifications-bell`, `rtButton`, `rt-speed-menu`; `endGlyph` у `rt-tag`, `loadingGlyph` у `rtButton`, `chooseGlyph` у `rt-image-upload`; пометить старые входы и `icon` у `rt-icon-button`, `rt-empty-state`, `rt-tab`, `rt-menu-item`; написать SC-UKV-2117
       Check: `grep -q "SC-UKV-2117" projects/ui-kit-v2/src/lib/components/menu/rt-menu-item.component.spec.ts && grep -q "loadingGlyph" projects/ui-kit-v2/src/lib/components/button/rt-button.directive.ts && grep -q "chooseGlyph" projects/ui-kit-v2/src/lib/components/image-upload/rt-image-upload.component.ts && pnpm exec jest -c projects/ui-kit-v2/jest.config.ts --maxWorkers=2 'menu|tag|message|notifications-bell|button|speed-menu|image-upload|icon-button|empty-state|tabs'` → exit 0
    3. Добавить `prevGlyph`, `nextGlyph`, `onGlyph`, `offGlyph`, `fieldGlyph`, `emptyGlyph` у шести списков и чата, `closeGlyph` у панели действий, `emptyPreviewGlyphs` у ленты и чата с ассистентом
       Check: `grep -q "prevGlyph" projects/ui-kit-v2/src/lib/components/pagination/rt-pagination.component.ts && grep -q "closeGlyph" projects/ui-kit-v2/src/lib/components/action-bar/rt-action-bar.component.ts && grep -q "emptyPreviewGlyphs" projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/rt-ai-chat.component.ts && pnpm exec jest -c projects/ui-kit-v2/jest.config.ts --maxWorkers=2 'pagination|toggle-switch|inline-edit|table|tree|aside|action-bar|thread-list|chat'` → exit 0
    4. Вынести входы иконок выбора из списка и динамического поля в базовый класс, добавить `invitationButtonGlyph` и `clearGlyph`; SC-UKV-2110
       Check: `grep -q "SC-UKV-2110" projects/ui-kit-v2/src/lib/components/dynamic-selector/rt-dynamic-selector-icons.base.spec.ts && pnpm exec jest -c projects/ui-kit-v2/jest.config.ts --maxWorkers=2 dynamic-selector` → exit 0
    5. Добавить `startGlyph` у пяти полей и `endGlyph` у `rt-input`, классы хоста от результата `rtIconPlace`; размер и цвет иконки четырёх полей — токены `--rt-field-icon-size` и `--rt-field-icon-color`; SC-UKV-2103, SC-UKV-2104, SC-UKV-2114, SC-UKV-2121
       Check: `grep -q "SC-UKV-2104" projects/ui-kit-v2/src/lib/components/icon/rt-icon-places.spec.ts && grep -q "SC-UKV-2121" projects/ui-kit-v2/src/lib/components/icon/rt-icon-places.spec.ts && grep -q -- "--rt-field-icon-size" projects/ui-kit-v2/src/styles/_semantic.scss && grep -rq -- "--rt-field-icon-size" projects/ui-kit-v2/src/lib/components/select projects/ui-kit-v2/src/lib/components/multiselect projects/ui-kit-v2/src/lib/components/autocomplete projects/ui-kit-v2/src/lib/components/input-number && pnpm exec jest -c projects/ui-kit-v2/jest.config.ts --maxWorkers=2 'select|multiselect|autocomplete|input|rt-icon-places'` → exit 0
    6. Проверить пометку у каждого старого входа таблицы договорённости и действие нового входа у каждого места, `rtButton` включительно: SC-UKV-2106…2109
       Check: `grep -q "SC-UKV-2109" projects/ui-kit-v2/src/lib/components/icon/rt-icon-places.spec.ts && grep -q "SC-UKV-2106" projects/ui-kit-v2/src/lib/components/icon/rt-icon-places.spec.ts && pnpm exec jest -c projects/ui-kit-v2/jest.config.ts --maxWorkers=2 rt-icon-places` → exit 0
- **Readiness sign:** тесты кита зелёные, снимки четырёх полей совпали с эталонами шага 2.1, файлы не длиннее 500 строк
- **Verified by:** `pnpm exec nx test @rt-tools/ui-kit-v2 --maxWorkers=2` — «Tests: … passed» без «failed»; `node tools/visual-gate.mjs ui-kit-v2 --affected origin/RT-2863-ui-kit-v2-foundations` — код 0

### 3. Витрина, дерево и тексты

- **Steps:**
    1. Добавить историю «один глиф в разных местах» при двух стратегиях со своим эталоном, перевести истории витрины, описания компонентов и девять файлов приложений на новые входы, замерить в браузере SC-UKV-2112 и SC-UKV-2113 под base и material и записать числа в ход
       Check: `grep -q "Замер SC-UKV-2112:" docs/tasks/RT-3084-icon-single-input/progress.md && ! grep -rqE '\b(icon|iconLeft|iconRight|emptyIcon|closeIcon|prevIcon|nextIcon|iconOn|iconOff|fieldIcon|iconEnd|chooseIcon|loadingIcon)=|\[(icon|iconLeft|emptyIcon|closeIcon|iconEnd)\]=' apps libs --include='*.html' && node tools/visual-gate.mjs ui-kit-v2 'icon-one-glyph'` → exit 0
    2. Влить договорённость в спеку значка, записать таблицу «старый вход → новый» и списки имён в журнал кита и README, вписать снятие 38 входов в карточку RT-3836 и план эпика, пересчитать пороги
       Check: `grep -q "startGlyph" projects/ui-kit-v2/CHANGELOG.md && grep -q "emptyPreviewGlyphs" projects/ui-kit-v2/CHANGELOG.md && grep -q "invitationButtonGlyph" projects/ui-kit-v2/CHANGELOG.md && grep -q "groupen" projects/ui-kit-v2/CHANGELOG.md && grep -q "RT-3836" docs/plans/ui-kit-v2-foundations.md && node tools/check-specs.mjs && pnpm run check:kit-weight && pnpm run check:ngdoctor` → exit 0
- **Readiness sign:** спека связана с тестами, снимки совпали, пороги записаны, карточка RT-3836 названа в ходе с новым признаком
- **Verified by:** `node tools/check-specs.mjs` и `node tools/visual-gate.mjs ui-kit-v2 --affected origin/RT-2863-ui-kit-v2-foundations` — код 0 у обеих

## Порядок с соседями

- Эпик шторок RT-3746 правит `rt-aside`, `rt-autocomplete`, `rtButton`, `rt-dynamic-selector`, `rt-icon-button`, `rt-multiselect`. Кто вливается вторым, переносит новые входы и пометки в файлы первого и пересчитывает пороги.
- Номера SC-UKV-2103…2121 взяты этой задачей, SC-UKV-2111 остаётся пустым; `pnpm run spec:next-id SC-UKV` перед слиянием показывает, что они не заняты в других ветках.

## What this work does not do

- Не снимает старые входы и не переносит умолчания мест на новые входы — RT-3836, её карточка получает признак «ни у одного компонента нет входа типа `IRtIcon.Name`».
- Не правит поля данных с иконкой: сегмент, действие панели, заголовок страницы, значок шапки боковой панели, пункты разделённой кнопки, бокового меню и быстрого меню, фильтр, навигацию, ленту, сведения рабочей области, логотип сервиса, уведомление — и два поля иконок настроек кита: признак карточки говорит о входах компонентов. Для них заводится своя задача, её номер пишется в ход.
- Не переводит пункт меню на стратегию: `glyph` пункта рисует как прежде до RT-3836.
- Не сводит `--rt-input-icon-*` и `--rt-field-icon-*` в одну пару: README называет обе рядом.
- Иконка уведомления-тоста — RT-2478.
- Механизм карточки `materialPairOf` уже снят; рисунок кита для глифа выбирает `resolveIconGlyph`.
