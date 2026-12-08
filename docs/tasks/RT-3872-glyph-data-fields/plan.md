# Plan

**Task:** RT-3872 · **Branch:** RT-3872-glyph-data-fields
**Spec:** `docs/specs/ui-kit-v2/icon-single-input/spec.md`
**Behaviour:** changes
**Причина:** значки, которые приложение передаёт в данных и в настройках кита, задаются только именем кита и рисуются по старому правилу, а входы компонентов после RT-3084 берут строку `glyph` — карточка #3872

## Points

- **A:** поля значков в данных навигации по разделам, шапки страницы и её групп, полосы страницы, полосы действий, фильтра, группы переключателей, тоста и уведомления, логотипа сервиса, меток шапки шторки, даты сообщения чата, блоков ссылки и источников чата с ассистентом, настройка значков важности тоста, настройка значков избранного бокового меню (`remove`, `drag`) и две настройки выбора из списка принимают только имя кита. Поля быстрого меню, кнопки с меню, действий деталей рабочей области и бокового меню уже строки, но называются `icon`. У полосы действий и группы переключателей поле `glyph` есть, но побеждает старое `icon`. Шесть старых полей обязательны, поэтому пункт без старого поля не задать.
- **This task reaches:** у каждого поля значка из таблицы пар спеки стоит поле-строка; оно побеждает старое поле и рисуется по стратегии значка; пункт можно задать одной строкой; старые поля помечены устаревшими, кит, его витрина и приложения дерева переведены на строку.
- **Sign:** сценарии SC-UKV-2221…2238 зелёные в `pnpm exec jest -c projects/ui-kit-v2/jest.config.ts --maxWorkers=2 glyph-data`; тест полей значков сам находит поля значков в публичных моделях, настройках и токенах кита и падает на поле без пары, не названное в исключениях; `node tools/check-specs.mjs` → exit 0.
- **Milestone G of the epic:** все задачи эпика в главной ветке, кит выпущен. Эта задача в веху не входит: PR идёт в ветку эпика, приложениям поля отдаёт выпуск кита после PR эпика в главную.
- **Metric:** нет: поля добавляются, считать нечего.

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | `projects/ui-kit-v2/src/lib/components/icon/rt-icon-place.pipe.ts:RtIconPlacePipe` — место значка из старого поля и строки для шаблона; `projects/ui-kit-v2/src/lib/components/icon/rt-icon-place.pipe.ts:RtGlyphPlacePipe` — одна строка значка из старого поля и строки для шаблона; `projects/ui-kit-v2/src/lib/components/icon/rt-icon-place.logic.ts:TRtIconBy` — тип пункта, заданного именем кита или строкой; `projects/ui-kit-v2/src/lib/components/toast/rt-toaster.model.ts:RT_TOAST_SEVERITY_GLYPHS` — строки значков важности тоста; `projects/ui-kit-v2/src/lib/components/side-menu/rt-side-menu-icon.logic.ts:rtSideMenuItemGlyph` — строка значка пункта бокового меню: сначала `glyph`, затем `icon`; `projects/ui-kit-v2/src/lib/components/side-menu/rt-side-menu-settings.service.ts:IRtSideMenuSettingsConfig` — строки значков избранного `glyphs` рядом с `icons`; `projects/ui-kit-v2/src/lib/components/dynamic-selector/rt-dynamic-selector-icons.base.ts:RtDynamicSelectorIconsBase` — порядок входа, настройки-строки и настройки-имени |
| Dependencies | шаблоны компонентов берут трубы из входа значка `@rt-tools/ui-kit-v2/icon`; трубы зовут `rtIconPlace` и `rtGlyphPlace` и не знают компонентов; модели с обязательным старым полем берут `TRtIconBy` из того же входа; приложения дерева берут модели кита, как прежде |
| Coupling | `projects/ui-kit-v2/src/lib/components/section-nav/rt-section-nav.model.ts` outgoing 1 → 2; `projects/ui-kit-v2/src/lib/components/page-header/bar/rt-page-bar.model.ts` outgoing 1 → 2; `projects/ui-kit-v2/src/lib/components/speed-menu/rt-speed-menu.model.ts` outgoing 1 → 2; `projects/ui-kit-v2/src/lib/components/service-logo/rt-service-logo.model.ts` outgoing 1 → 2; `projects/ui-kit-v2/src/lib/components/side-menu/rt-side-menu.model.ts` outgoing 1 → 2; `projects/ui-kit-v2/src/lib/components/workspace-details/rt-workspace-details.model.ts` outgoing 5 → 6; `projects/ui-kit-v2/src/lib/components/page-header/bar/rt-page-bar.component.ts` outgoing 10 → 11; `projects/ui-kit-v2/src/lib/components/speed-menu/rt-speed-menu.component.ts` outgoing 7 → 8; `projects/ui-kit-v2/src/lib/components/split-button/rt-split-button.component.ts` outgoing 6 → 7; `projects/ui-kit-v2/src/lib/components/workspace-details/rt-workspace-details.component.ts` outgoing 21 → 22; `projects/ui-kit-v2/src/rich-editor/lib/components/chat/rt-chat.component.ts` outgoing 14 → 15; `projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/blocks/link/rt-ai-chat-link.component.ts` outgoing 3 → 4; `projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/blocks/sources/rt-ai-chat-sources.component.ts` outgoing 3 → 4; компоненты, которые уже берут вход значка (навигация по разделам, шапка страницы и её части, полоса действий, группа переключателей, тост, логотип, шапка шторки), связей не прибавляют; cycles none; imports past the entry none |
| Patterns | Adapter — `projects/ui-kit-v2/src/lib/components/icon/rt-icon-place.pipe.ts:RtIconPlacePipe`, шаблон не зовёт функцию, а пара «старое поле, строка» сводится в место значка по тому же правилу, что у входов; dropped: `computed` в каждом компоненте над списком пунктов |
| Terms | «поле-строка значка» — поле `glyph` в данных рядом со старым полем значка; «таблица пар» — перечень «старое поле → поле-строка» в контракте спеки; «место значка» уже в описании кита |
| Input | от приложения: `glyph` в пункте данных — имя кита, имя Material, пустая строка (значок скрыт), не задан (рисует старое поле); пункт только со строкой; пункт только со старым полем; пункт без обоих полей там, где поле было обязательным, — отказ проверки типов; `icon: null` без строки у тоста и уведомления — без значка, оба не заданы — значок важности; токен строк важности задан — он сильнее токена имён, подменён только токен имён — рисуется подменённое; пункт быстрого меню с `icon: 'manage_search'` собирается и рисует как прежде; от модели ответа: `glyph` в блоке ссылки и источников — строка, пустая, не строка — отказ к старому полю. new: SC-UKV-2221…SC-UKV-2238; SC-UKV-2220 as a reference; `projects/ui-kit-v2/src/lib/components/icon/rt-icon-glyph-data.spec.ts`; обход полей — `projects/ui-kit-v2/src/lib/components/icon/rt-icon-field-walk.spec.ts`; трубы — `projects/ui-kit-v2/src/lib/components/icon/rt-icon-place.pipe.spec.ts` |
| Bounds | старые поля и токен имён рисуют как прежде, пока не задана строка; у шести обязательных полей тип становится `TRtIconBy<TOld>` = `{ icon: TOld; glyph?: string } \| { glyph: string; icon?: TOld }`, где `TOld` — прежний тип поля: `TRtIconBy<IRtIcon.Name>` у `IRtSectionNav.Item`, `IRtPageBar.Action` и `IRtServiceLogo.IconItem`, `TRtIconBy<string>` у `IRtSpeedMenu.Action`, `IRtWorkspaceDetails.Action` и кнопки пункта бокового меню, так что прежние имена Material в строковых полях собираются, как сейчас; чтение `item.icon` даёт прежний тип поля или `undefined`, ломается только код, который кладёт его в переменную типа имени, и журнал кита это называет; селекторы, выходы и ключи хранения не меняются; схемы блоков чата только получают необязательное поле; вход компонента побеждает настройку кита, как сейчас; места, где кит сам читает старое поле, отключают правило устаревания строкой с причиной, как в RT-3084; старые поля снимаются не раньше следующей минорной версии после выпуска, в котором вышла RT-3872 |
| Priority | надёжность над краткостью: старые данные приложений рисуются без правок |
| Budget | `projects/ui-kit-v2/src/lib/components/icon/rt-icon-place.pipe.ts` up to 40; `projects/ui-kit-v2/src/lib/components/icon/rt-icon-place.logic.ts` up to 60; `projects/ui-kit-v2/src/lib/components/side-menu/rt-side-menu.component.ts` up to 500; `projects/ui-kit-v2/src/lib/components/side-menu/rt-side-menu-icon.logic.ts` up to 70; `projects/ui-kit-v2/src/lib/components/dynamic-selector/rt-dynamic-selector-icons.base.ts` up to 80; `projects/ui-kit-v2/src/lib/components/page-header/rt-page-header.logic.ts` up to 280; `projects/ui-kit-v2/src/lib/components/toast/rt-toaster.model.ts` up to 110; new code files: 1 — a test suite is not counted; new dependencies: 0 |

## Task footprint

| What | Where |
| --- | --- |
| Specs (правится) | `docs/specs/ui-kit-v2/icon-single-input/` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/` |
| Code (правится) | `projects/ui-kit-v2/src/lib/config/` |
| Code (правится) | `projects/ui-kit-v2/src/lib/platform/` |
| Code (правится) | `projects/ui-kit-v2/src/lib/util/` |
| Code (правится) | `projects/ui-kit-v2/src/rich-editor/lib/components/` |
| Showcase (правится) | `projects/ui-kit-v2/src/showcase/` |
| Code (правится) | `libs/message-bus-admin/common/container/feature/` |
| Code (правится) | `libs/message-bus-admin/chat/util/` |
| Code (правится) | `apps/auth-example-admin/src/app/records/` |
| Kit log (правится) | `projects/ui-kit-v2/CHANGELOG.md` |
| Thresholds (правится) | `tools/kit-weight-threshold.json` |
| Thresholds (правится) | `tools/ngdoctor-threshold.json` |
| Plan of the epic (правится) | `docs/plans/ui-kit-v2-foundations.md` |

## What counts as done

- У каждого поля значка из таблицы пар спеки стоит поле-строка; оно побеждает старое поле; пункт задаётся одной строкой; тест полей значков зелёный.
- Значки важности тоста задаются токеном строк; токен имён рисует как прежде.
- Полоса действий и группа переключателей рисуют `glyph`, когда заданы оба поля; спека называет это исключением из правила прежних входов.
- Старые поля помечены устаревшими с именем нового поля; журнал кита называет пары, переименования, переворот порядка и смену типа чтения `icon`.
- Истории и витрина кита, меню админки, действия чата админки и дата сообщения примера записей задают значок строкой.
- `node tools/check-specs.mjs` → exit 0; линтер всех проектов и набор перед отправкой зелёные.

## Stages

### 1. Договорённость в спеке

- **Steps:**
    1. Спека места значка получает правило о поле-строке в данных, таблицу пар в контракте, исключение для полосы действий и группы переключателей, правило бокового меню со своим шаблоном и сценарии SC-UKV-2221…2238
       Check: `grep -c "SC-UKV-2238" docs/specs/ui-kit-v2/icon-single-input/scenarios.md` → >= 1
- **Readiness sign:** новые сценарии и таблица пар записаны, тестов ещё нет.
- **Verified by:** `node tools/check-specs.mjs` — отказ называет только SC-UKV-2221…2238 без тестов.

### 2. Трубы, тип пункта и тест полей значков

- **Steps:**
    1. Трубы `rtIconPlace` и `rtGlyphPlace` и тип `TRtIconBy` во входе значка
       Check: `grep -c "class RtIconPlacePipe" projects/ui-kit-v2/src/lib/components/icon/rt-icon-place.pipe.ts` → >= 1
    2. Обход полей значков в своём наборе: читает исходники публичных моделей, схем, настроек и токенов кита, находит поля с типом имени кита или именем `icon` и `*Icon` в экспортируемых интерфейсах и падает на поле без пары и без строки в `RT_ICON_FIELD_EXCEPTIONS`; исключения — значки, которые кит считает сам, и поля, которые значком не являются (`IRtIconSet.names`, `IButton.PlaceLook.icon`, `IRtAsideSheetButton.icon`, `IRtSideMenuIconContext.icon`); случай с подложенным исходником модели требует от обхода ровно одно поле без пары
       Check: `grep -c "RT_ICON_FIELD_EXCEPTIONS" projects/ui-kit-v2/src/lib/components/icon/rt-icon-field-walk.spec.ts` → >= 1
- **Readiness sign:** трубы и тип отданы входом `@rt-tools/ui-kit-v2/icon`; обход красный на ещё не переведённых полях и зелёный на случае с подложенным полем; его признак — этап 8.
- **Verified by:** `pnpm exec jest -c projects/ui-kit-v2/jest.config.ts --maxWorkers=2 rt-icon-place.pipe` — зелёный.

### 3. Меню и навигация

- **Steps:**
    1. Боковое меню: `glyph` у пункта и у кнопки пункта; строка уходит в свой шаблон так же, как имя; предупреждение о значке вне набора читает то же поле, что и рисование: сначала `glyph`, затем `icon`; настройка значков избранного получает `glyphs` рядом с `icons`
       Check: `grep -c "glyph" projects/ui-kit-v2/src/lib/components/side-menu/rt-side-menu.model.ts` → >= 2
    2. Быстрое меню, кнопка с меню, навигация по разделам; обязательные поля получают `TRtIconBy`
       Check: `set -o pipefail; grep -l "glyph" projects/ui-kit-v2/src/lib/components/speed-menu/rt-speed-menu.model.ts projects/ui-kit-v2/src/lib/components/split-button/rt-split-button.model.ts projects/ui-kit-v2/src/lib/components/section-nav/rt-section-nav.model.ts | wc -l` → = 3
    3. Шапка страницы, её группы и полоса страницы
       Check: `set -o pipefail; grep -l "glyph" projects/ui-kit-v2/src/lib/components/page-header/rt-page-header.model.ts projects/ui-kit-v2/src/lib/components/page-header/bar/rt-page-bar.model.ts projects/ui-kit-v2/src/lib/components/page-header/bar/rt-page-bar.component.html | wc -l` → = 3
- **Readiness sign:** строка в пункте меню и навигации побеждает старое поле, пункт задаётся одной строкой.
- **Verified by:** `pnpm exec jest -c projects/ui-kit-v2/jest.config.ts --maxWorkers=2 glyph-data side-menu speed-menu split-button section-nav page-header` — зелёные.

### 4. Действия, варианты и метки

- **Steps:**
    1. Полоса действий и группа переключателей: `glyph` побеждает
       Check: `set -o pipefail; grep -l "rtIconPlace" projects/ui-kit-v2/src/lib/components/action-bar/rt-action-bar.component.html projects/ui-kit-v2/src/lib/components/toggle-button-group/rt-toggle-button-group.component.html | wc -l` → = 2
    2. Фильтр, действия деталей рабочей области, метки шапки шторки
       Check: `set -o pipefail; grep -l "glyph" projects/ui-kit-v2/src/lib/components/filter-control/rt-filter-control.model.ts projects/ui-kit-v2/src/lib/components/workspace-details/rt-workspace-details.model.ts projects/ui-kit-v2/src/lib/components/aside/header/rt-aside-header.model.ts | wc -l` → = 3
- **Readiness sign:** строка варианта и действия побеждает старое поле.
- **Verified by:** `pnpm exec jest -c projects/ui-kit-v2/jest.config.ts --maxWorkers=2 glyph-data action-bar toggle-button-group filter-control workspace-details aside` — зелёные.

### 5. Уведомления, логотип и чат

- **Steps:**
    1. Уведомление и тост: `glyph` рядом с `icon`; токен строк важности `RT_TOAST_SEVERITY_GLYPHS` объявлен без значения по умолчанию, читается как необязательный и, когда задан, сильнее токена имён
       Check: `grep -c "RT_TOAST_SEVERITY_GLYPHS" projects/ui-kit-v2/src/lib/components/toast/rt-toaster.model.ts` → >= 1
    2. Логотип сервиса и дата сообщения чата (`dateGlyph`)
       Check: `set -o pipefail; grep -l "glyph" projects/ui-kit-v2/src/lib/components/service-logo/rt-service-logo.model.ts projects/ui-kit-v2/src/rich-editor/lib/components/chat/rt-chat.model.ts projects/ui-kit-v2/src/lib/platform/notification.model.ts | wc -l` → = 3
- **Readiness sign:** строка тоста, логотипа и даты побеждает старое поле; тост без токена строк рисует как прежде.
- **Verified by:** `pnpm exec jest -c projects/ui-kit-v2/jest.config.ts --maxWorkers=2 glyph-data toast service-logo chat` — зелёные.

### 6. Блоки чата с ассистентом

- **Steps:**
    1. Модель, разбор и схемы ссылки и источников получают `glyph`
       Check: `set -o pipefail; grep -l "glyph" projects/ui-kit-v2/src/lib/util/link.schema.ts projects/ui-kit-v2/src/lib/util/sources.schema.ts projects/ui-kit-v2/src/lib/util/link-data.ts projects/ui-kit-v2/src/lib/util/sources-data.ts projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/rt-ai-chat.model.ts | wc -l` → = 5
    2. Блоки ссылки и источников рисуют строку раньше имени по умолчанию
       Check: `set -o pipefail; grep -l "glyph" projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/blocks/link/rt-ai-chat-link.component.ts projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/blocks/sources/rt-ai-chat-sources.component.ts | wc -l` → = 2
- **Readiness sign:** блок с `glyph` доходит до значка, блок без него рисуется как прежде.
- **Verified by:** `pnpm exec jest -c projects/ui-kit-v2/jest.config.ts --maxWorkers=2 glyph-data link-data sources-data ai-chat` — зелёные.

### 7. Настройки выбора из списка

- **Steps:**
    1. Настройки кита `invitationButtonGlyph` и `clearGlyph`; вход побеждает настройку, строка настройки — имя настройки
       Check: `grep -c "clearGlyph" projects/ui-kit-v2/src/lib/config/rt-kit-config.model.ts` → >= 1
- **Readiness sign:** порядок «вход-строка, вход-имя, настройка-строка, настройка-имя».
- **Verified by:** `pnpm exec jest -c projects/ui-kit-v2/jest.config.ts --maxWorkers=2 glyph-data dynamic-selector` — зелёные.

### 8. Пометки, витрина, приложения, журнал и пороги

- **Steps:**
    1. Старые поля и токен имён помечены устаревшими с именем замены; истории и витрина кита задают значок строкой
       Check: `set -o pipefail; grep -rl "@deprecated" projects/ui-kit-v2/src/lib/components --include='*.model.ts' | xargs grep -l "glyph" | wc -l` → = 13
    2. Меню админки, действия чата админки и дата сообщения примера записей задают значок строкой
       Check: `set -o pipefail; grep -l "glyph" libs/message-bus-admin/common/container/feature/src/lib/admin-container.component.ts libs/message-bus-admin/chat/util/src/lib/chat-workspace.logic.ts apps/auth-example-admin/src/app/records/records.page.ts | wc -l` → = 3
    3. Журнал кита называет пары, переименования, переворот порядка и смену типа чтения `icon`
       Check: `grep -c "RT-3872" projects/ui-kit-v2/CHANGELOG.md` → >= 1
    4. План эпика называет срок снятия полей RT-3872
       Check: `grep -c "после выпуска, в котором вышла RT-3872" docs/plans/ui-kit-v2-foundations.md` → >= 1
    5. Порог веса кита пересчитан
       Check: `git diff --quiet origin/RT-2863-ui-kit-v2-foundations -- tools/kit-weight-threshold.json` → exit 1
    6. Порог проверки Angular пересчитан
       Check: `git diff --quiet origin/RT-2863-ui-kit-v2-foundations -- tools/ngdoctor-threshold.json` → exit 1
- **Readiness sign:** линтер всех проектов, журнал и пороги сходятся с деревом.
- **Verified by:** `pnpm exec jest -c projects/ui-kit-v2/jest.config.ts --maxWorkers=2 rt-icon-field-walk` — зелёный; `pnpm exec nx run-many -t lint --parallel=2` — exit 0; `node tools/check-specs.mjs` — exit 0; `pnpm run check:kit-weight` и `pnpm run check:ngdoctor` — exit 0.

## What this work does not do

- Не снимает старые поля: они снимаются не раньше следующей минорной версии после выпуска, в котором вышла RT-3872.
- Не трогает значки, которые кит считает сам: стрелки плитки показателя, значки операторов фильтра таблицы, превью списка тредов.
- Не трогает таблицу: `IRtDataTable.Icon` уже задаётся строкой `glyph`.
- Не меняет вид компонентов: значок рисуется тем же способом. Исключение одобрено владельцем: у пункта полосы действий и группы переключателей с обоими полями теперь рисуется `glyph`.
