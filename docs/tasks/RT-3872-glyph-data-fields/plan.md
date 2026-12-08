# Plan

**Task:** RT-3872 · **Branch:** RT-3872-glyph-data-fields
**Spec:** `docs/specs/ui-kit-v2/icon-single-input/spec.md`
**Behaviour:** changes
**Причина:** значки, которые приложение передаёт в данных и в настройках кита, задаются только именем кита и рисуются по старому правилу, а входы компонентов после RT-3084 берут строку `glyph` — карточка #3872

## Points

- **A:** около двадцати полей значков в моделях данных кита, два поля настроек выбора из списка и значки блоков ссылки и источников чата с ассистентом задаются только именем кита. У полосы действий и группы переключателей поле `glyph` есть, но побеждает старое `icon`.
- **This task reaches:** рядом с каждым полем значка в данных, в настройках и в блоках чата стоит поле-строка `glyph`; оно побеждает старое поле и рисуется по стратегии значка; старые поля помечены устаревшими.
- **Sign:** сценарии SC-UKV-2221…2232 зелёные в `pnpm exec jest -c projects/ui-kit-v2/jest.config.ts --maxWorkers=2 glyph-data`; `node tools/check-specs.mjs` → exit 0.
- **Milestone G of the epic:** все задачи эпика в главной ветке, кит выпущен. Эта задача в веху не входит.
- **Metric:** нет: поля добавляются, считать нечего.

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | `projects/ui-kit-v2/src/lib/components/icon/rt-icon-place.pipe.ts:RtIconPlacePipe` — место значка из старого поля и строки для шаблона; `projects/ui-kit-v2/src/lib/components/icon/rt-icon-place.pipe.ts:RtGlyphPlacePipe` — одна строка значка из старого поля и строки для шаблона; `projects/ui-kit-v2/src/lib/components/side-menu/rt-side-menu-icon.logic.ts:rtSideMenuIconName` — строка значка пункта меню с учётом `glyph`; `projects/ui-kit-v2/src/lib/components/dynamic-selector/rt-dynamic-selector-icons.base.ts:RtDynamicSelectorIconsBase` — порядок входа, настройки-строки и настройки-имени |
| Dependencies | шаблоны компонентов берут трубы из входа значка `@rt-tools/ui-kit-v2/icon`; трубы зовут `rtIconPlace` и `rtGlyphPlace` и не знают компонентов; модели данных не импортируют ничего нового |
| Coupling | `projects/ui-kit-v2/src/lib/components/section-nav/rt-section-nav.component.ts` outgoing 4 → 5; `projects/ui-kit-v2/src/lib/components/page-header/rt-page-header.component.ts` outgoing 12 → 13; `projects/ui-kit-v2/src/lib/components/page-header/mobile/rt-page-header-mobile.component.ts` outgoing 5 → 6; `projects/ui-kit-v2/src/lib/components/page-header/rail/rt-page-rail.component.ts` outgoing 8 → 9; `projects/ui-kit-v2/src/lib/components/page-header/rail/rt-page-phone-menu.component.ts` outgoing 4 → 5; `projects/ui-kit-v2/src/lib/components/page-header/rail/rt-page-actions.component.ts` outgoing 5 → 6; `projects/ui-kit-v2/src/lib/components/action-bar/rt-action-bar.component.ts` outgoing 8 → 9; `projects/ui-kit-v2/src/lib/components/toggle-button-group/rt-toggle-button-group.component.ts` outgoing 10 → 11; cycles none; imports past the entry none |
| Patterns | Adapter — `projects/ui-kit-v2/src/lib/components/icon/rt-icon-place.pipe.ts:RtIconPlacePipe`, шаблон не зовёт функцию, а пара «старое поле, строка» сводится в место значка по тому же правилу, что у входов; dropped: `computed` в каждом компоненте над списком пунктов |
| Terms | «поле-строка значка» — поле `glyph` в данных рядом со старым полем значка; «место значка» уже в описании кита |
| Input | от приложения: `glyph` в пункте данных — имя кита, имя Material, пустая строка, не задан; от модели ответа: `glyph` в блоке ссылки и источников — строка, пустая, не строка — отказ к старому полю. new: SC-UKV-2221…SC-UKV-2232; SC-UKV-2220 as a reference; `projects/ui-kit-v2/src/lib/components/icon/rt-icon-glyph-data.spec.ts` |
| Bounds | старые поля рисуют как прежде, пока не задана строка; селекторы, выходы и ключи хранения не меняются; схемы блоков чата только получают необязательное поле; вход компонента побеждает настройку кита, как сейчас |
| Priority | надёжность над краткостью: старые данные приложений рисуются без правок |
| Budget | `projects/ui-kit-v2/src/lib/components/icon/rt-icon-place.pipe.ts` up to 40; `projects/ui-kit-v2/src/lib/components/side-menu/rt-side-menu.component.ts` up to 500; `projects/ui-kit-v2/src/lib/components/side-menu/rt-side-menu-icon.logic.ts` up to 70; `projects/ui-kit-v2/src/lib/components/dynamic-selector/rt-dynamic-selector-icons.base.ts` up to 80; `projects/ui-kit-v2/src/lib/components/page-header/rt-page-header.logic.ts` up to 280; new code files: 1 — a test suite is not counted; new dependencies: 0 |

## Task footprint

| What | Where |
| --- | --- |
| Specs (правится) | `docs/specs/ui-kit-v2/icon-single-input/` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/` |
| Code (правится) | `projects/ui-kit-v2/src/lib/config/` |
| Code (правится) | `projects/ui-kit-v2/src/lib/platform/` |
| Code (правится) | `projects/ui-kit-v2/src/lib/util/` |
| Code (правится) | `projects/ui-kit-v2/src/rich-editor/lib/components/` |
| Kit log (правится) | `projects/ui-kit-v2/CHANGELOG.md` |
| Thresholds (правится) | `tools/kit-weight-threshold.json` |
| Thresholds (правится) | `tools/ngdoctor-threshold.json` |
| Plan of the epic (правится) | `docs/plans/ui-kit-v2-foundations.md` |

## What counts as done

- Рядом с каждым публичным полем значка в данных, в настройках выбора из списка и в блоках ссылки и источников стоит поле-строка; оно побеждает старое поле.
- Полоса действий и группа переключателей рисуют `glyph`, когда заданы оба поля.
- Старые поля помечены устаревшими; журнал кита называет пары «старое поле → новое» и переворот порядка в двух местах.
- `node tools/check-specs.mjs` → exit 0; набор перед отправкой зелёный.

## Stages

### 1. Договорённость в спеке

- **Steps:**
    1. Спека места значка получает правило о поле-строке в данных и сценарии SC-UKV-2221…2232
       Check: `grep -c "SC-UKV-2232" docs/specs/ui-kit-v2/icon-single-input/scenarios.md` → >= 1
- **Readiness sign:** новые сценарии записаны, их тестов ещё нет.
- **Verified by:** `node tools/check-specs.mjs` — отказ называет только SC-UKV-2221…2232 без тестов.

### 2. Трубы места значка

- **Steps:**
    1. Трубы `rtIconPlace` и `rtGlyphPlace` во входе значка
       Check: `grep -c "class RtIconPlacePipe" projects/ui-kit-v2/src/lib/components/icon/rt-icon-place.pipe.ts` → >= 1
- **Readiness sign:** трубы отданы входом `@rt-tools/ui-kit-v2/icon`.
- **Verified by:** `pnpm exec jest -c projects/ui-kit-v2/jest.config.ts --maxWorkers=2 rt-icon-place` — зелёный.

### 3. Меню и навигация

- **Steps:**
    1. Боковое меню: `glyph` у пункта и у кнопки пункта
       Check: `grep -c "glyph" projects/ui-kit-v2/src/lib/components/side-menu/rt-side-menu.model.ts` → >= 2
    2. Быстрое меню, кнопка с меню, навигация по разделам
       Check: `grep -L "glyph?: string" projects/ui-kit-v2/src/lib/components/speed-menu/rt-speed-menu.model.ts projects/ui-kit-v2/src/lib/components/split-button/rt-split-button.model.ts projects/ui-kit-v2/src/lib/components/section-nav/rt-section-nav.model.ts` → no output
    3. Шапка страницы, её группы и полоса
       Check: `grep -c "glyph" projects/ui-kit-v2/src/lib/components/page-header/rt-page-header.model.ts` → >= 2
- **Readiness sign:** строка в пункте меню и навигации побеждает старое поле.
- **Verified by:** `pnpm exec jest -c projects/ui-kit-v2/jest.config.ts --maxWorkers=2 glyph-data side-menu speed-menu split-button section-nav page-header` — зелёные.

### 4. Действия, варианты и метки

- **Steps:**
    1. Полоса действий и группа переключателей: `glyph` побеждает
       Check: `grep -L "rtIconPlace" projects/ui-kit-v2/src/lib/components/action-bar/rt-action-bar.component.html projects/ui-kit-v2/src/lib/components/toggle-button-group/rt-toggle-button-group.component.html` → no output
    2. Фильтр, действия деталей рабочей области, метки шапки шторки
       Check: `grep -L "glyph" projects/ui-kit-v2/src/lib/components/filter-control/rt-filter-control.model.ts projects/ui-kit-v2/src/lib/components/workspace-details/rt-workspace-details.model.ts projects/ui-kit-v2/src/lib/components/aside/header/rt-aside-header.model.ts` → no output
- **Readiness sign:** строка варианта и действия побеждает старое поле.
- **Verified by:** `pnpm exec jest -c projects/ui-kit-v2/jest.config.ts --maxWorkers=2 glyph-data action-bar toggle-button-group filter-control workspace-details aside` — зелёные.

### 5. Уведомления, логотип и чат

- **Steps:**
    1. Уведомление и тост: `glyph` рядом с `icon`, оба не заданы — значок важности
       Check: `grep -L "glyph" projects/ui-kit-v2/src/lib/platform/notification.model.ts projects/ui-kit-v2/src/lib/components/toast/rt-toaster.model.ts` → no output
    2. Логотип сервиса и дата сообщения чата (`dateGlyph`)
       Check: `grep -c "dateGlyph" projects/ui-kit-v2/src/rich-editor/lib/components/chat/rt-chat.model.ts` → >= 1
- **Readiness sign:** строка тоста, логотипа и даты побеждает старое поле.
- **Verified by:** `pnpm exec jest -c projects/ui-kit-v2/jest.config.ts --maxWorkers=2 glyph-data toast service-logo chat` — зелёные.

### 6. Блоки чата с ассистентом

- **Steps:**
    1. Данные и схемы ссылки и источников получают `glyph`
       Check: `grep -L "glyph" projects/ui-kit-v2/src/lib/util/link.schema.ts projects/ui-kit-v2/src/lib/util/sources.schema.ts` → no output
    2. Блоки ссылки и источников рисуют строку раньше имени по умолчанию
       Check: `grep -c "glyph" projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/blocks/link/rt-ai-chat-link.component.ts` → >= 1
- **Readiness sign:** блок с `glyph` рисует его, блок без него — как прежде.
- **Verified by:** `pnpm exec jest -c projects/ui-kit-v2/jest.config.ts --maxWorkers=2 glyph-data link-data sources-data ai-chat` — зелёные.

### 7. Настройки выбора из списка

- **Steps:**
    1. Настройки кита `invitationButtonGlyph` и `clearGlyph`; вход побеждает настройку, строка настройки — имя настройки
       Check: `grep -c "clearGlyph" projects/ui-kit-v2/src/lib/config/rt-kit-config.model.ts` → >= 1
- **Readiness sign:** порядок «вход-строка, вход-имя, настройка-строка, настройка-имя».
- **Verified by:** `pnpm exec jest -c projects/ui-kit-v2/jest.config.ts --maxWorkers=2 glyph-data dynamic-selector` — зелёные.

### 8. Пометки, журнал и пороги

- **Steps:**
    1. Старые поля помечены устаревшими, потребители в ките переведены на строку
       Check: `pnpm exec eslint projects/ui-kit-v2/src` → exit 0
    2. Журнал кита называет пары «старое поле → новое» и переворот порядка
       Check: `grep -c "RT-3872" projects/ui-kit-v2/CHANGELOG.md` → >= 1
    3. План эпика отмечает поля для снятия в RT-3836
       Check: `grep -c "RT-3872" docs/plans/ui-kit-v2-foundations.md` → >= 2
    4. Пороги веса кита и проверки Angular пересчитаны
       Check: `pnpm run check:kit-weight` → exit 0
- **Readiness sign:** линтер, журнал и пороги сходятся с деревом.
- **Verified by:** `node tools/check-specs.mjs` — exit 0; `pnpm run check:ngdoctor` — exit 0.

## What this work does not do

- Не снимает старые поля: они снимаются вместе с входами в RT-3836.
- Не трогает значки, которые кит считает сам: стрелки плитки показателя, значки операторов фильтра таблицы, превью списка тредов.
- Не трогает таблицу: `IRtDataTable.Icon` уже задаётся строкой `glyph`.
- Не меняет вид компонентов: значок рисуется тем же способом, меняется только то, какое поле его задаёт.
