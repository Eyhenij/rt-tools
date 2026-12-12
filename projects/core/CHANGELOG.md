## [0.5.2](https://github.com/Eyhenij/rt-tools/compare/rt-core%400.5.1...rt-core%400.5.2) (2026-12-09)

- **RT-3478** innerHTML пишется напрямую, а DomSanitizer обходится в трёх местах ([#3504](https://github.com/Eyhenij/rt-tools/pull/3504))
- **RT-3479** Слоты кита шаблонами, эффекты без записи сигналов, примеры на @if и @for ([#3507](https://github.com/Eyhenij/rt-tools/pull/3507))
- **RT-3480** Привязки к хосту, сигнальные запросы и inject() в ките и core ([#3513](https://github.com/Eyhenij/rt-tools/pull/3513))
- **RT-3481** Находки oxlint в utils, core и ките: isNil, приведения, схема графиков через anyOf ([#3515](https://github.com/Eyhenij/rt-tools/pull/3515))
- **RT-3484** Angular Doctor не находит глобального document, картинки с причинами — в пороге ([#3562](https://github.com/Eyhenij/rt-tools/pull/3562))
- **RT-3485** Синглтоны помечены @Service вместо @Injectable с корнем ([#3567](https://github.com/Eyhenij/rt-tools/pull/3567))

## [0.5.1](https://github.com/Eyhenij/rt-tools/compare/rt-core@0.5.0...rt-core@0.5.1) (2026-10-10)

# [0.5.0](https://github.com/Eyhenij/rt-tools/compare/rt-core@0.4.0...rt-core@0.5.0) (2026-09-09)

### Features

- **rt:core:** входы компонента, созданного в коде, проверяются сборкой ([61db5b1](https://github.com/Eyhenij/rt-tools/commit/61db5b189e083ca0ed5d89aa6e898b999cfa2e75)), closes [#7](https://github.com/Eyhenij/rt-tools/issues/7)
- **rt:core:** локальное значение шаблона называется именем ([32e4ca5](https://github.com/Eyhenij/rt-tools/commit/32e4ca5c8119fade1673518964f42e20d73e4524)), closes [#101](https://github.com/Eyhenij/rt-tools/issues/101)
- **rt:core:** часовой пояс читателя спрашивается через службу ([6cc085f](https://github.com/Eyhenij/rt-tools/commit/6cc085fb60dc069ae53c725b36b0e508570764d8)), closes [#97](https://github.com/Eyhenij/rt-tools/issues/97)
- **rt:utils:** импорты переехавшего переставляет инструмент дерева ([8d5beb0](https://github.com/Eyhenij/rt-tools/commit/8d5beb0ce4dddeeff431d17561e99296125f9b16)), closes [#220](https://github.com/Eyhenij/rt-tools/issues/220)

# [0.4.0](https://github.com/Eyhenij/rt-tools/compare/rt-core@0.3.1...rt-core@0.4.0) (2026-09-03)

### Features

- **rt:message-bus:** админка заводится каркасом, входом и оболочкой с меню ([7736c6c](https://github.com/Eyhenij/rt-tools/commit/7736c6cf9f79e335c550ca5e41764ba265c23c75))

### Features

- **rt:core:** набор входов компонента, созданного в коде, проверяется сборкой: имена берутся у
  самого класса и отбираются по типу поля, а значением служит то, что вход принимает снаружи.
  Компонент, поднятый разметкой, обе ошибки — чужое имя и чужой тип — ловит проверкой шаблона;
  созданный в коде не ловил ни одной. Ставятся входы своей функцией: тип, объявленный и никем не
  применённый, не проверяет ничего.

- **rt:core:** служба часового пояса отвечает поясом читателя, а вне браузера — согласованным
  `UTC`, не спрашивая окружения вовсе. Пояс машины, отдающей страницу, выглядит настоящим ответом
  и врёт про читателя: разницу в несколько часов замечает только тот, у кого дата съехала на день.
  Читается пояс при каждом обращении — читатель переезжает и правит настройку системы, не
  перезагружая вкладку.

- **rt:core:** `*rtLet` называет значение именем внутри куска разметки: выражение стоит в шаблоне
  один раз, а дальше читается именем — умолчанием или именем директивы. Показом директива не
  распоряжается: содержимое рисуется при любом значении, пустом в том числе, и условие, написанное
  рядом, она не отменяет. Представление создаётся один раз, поэтому смена значения не роняет
  состояние того, что внутри: набранный текст, открытую панель, положение прокрутки. Тип значения
  доезжает до содержимого — строгая проверка шаблона знает его без приведения.

### BREAKING CHANGES

- **rt:core:** импорты переехавшего из `@rt-tools/utils` переставляет `pnpm run migrate:utils-imports <каталог>` — он же
  переименовывает `POSITION_ENUM` в `EPosition` по ходу перестановки, так что оба перехода делаются одним прогоном.
  Смешанное объявление он делит надвое и оставляет в прежнем пакете то, что там и осталось.

- **rt:core:** псевдонимы типа получили приставку `T`: в этом дереве `I` носит интерфейс, а `T` — псевдоним типа, и
  правило линтера требует именно её. Псевдонимов под прежними именами не оставлено — у символа одно имя, и переход
  состоит в правке импортов. Переименовано 3:

    - `IModsObject` → `TModsObject`
    - `IPrimitive` → `TPrimitive`
    - `StorageType` → `TStorageType`

- **rt:core:** перечисления получили приставку `E` и имя в PascalCase: приставка рода в этом дереве одна на все
  объявления, и правило линтера требует её у перечисления так же, как у интерфейса и псевдонима типа. Значения внутри
  перечислений не тронуты. Переименовано 2:

    - `POSITION_ENUM` → `EPosition`
    - `STORAGE_TYPES_ENUM` → `EStorageTypes`

## [0.3.1](https://github.com/Eyhenij/rt-tools/compare/rt-core@0.3.0...rt-core@0.3.1) (2026-08-02)

# [0.3.0](https://github.com/Eyhenij/rt-tools/compare/rt-core@0.2.0...rt-core@0.3.0) (2026-08-02)

### Code Refactoring

- prefix the interfaces and generic type helpers with I ([bcb5e76](https://github.com/Eyhenij/rt-tools/commit/bcb5e76c064b82d46f152a6af807b94b2010384d)), closes [#234](https://github.com/Eyhenij/rt-tools/issues/234)

### BREAKING CHANGES

- every renamed type is part of the published surface.
  `import { Nullable } from '@rt-tools/utils'` becomes
  `import { INullable } from '@rt-tools/utils'`, and likewise for the rest.
  No aliases are left behind — a symbol keeps exactly one name.

Co-Authored-By: Claude Opus 5 (1M context) <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01CkpaW5obf3ezRvTHYaDw2i

## [0.0.6](https://github.com/Eyhenij/rt-tools/compare/rt-core@0.0.5...rt-core@0.0.6) (2026-07-14)

### BREAKING CHANGES

- **rt:core:** `MessageBusEvent` → `IMessageBusEvent` and `Primitive` → `IPrimitive`, matching the `I`-prefix convention.

# [0.2.0](https://github.com/Eyhenij/rt-tools/compare/rt-core@0.1.0...rt-core@0.2.0) (2026-08-02)

# [0.1.0](https://github.com/Eyhenij/rt-tools/compare/rt-core@0.0.5...rt-core@0.1.0) (2026-08-02)

### Bug Fixes

- **rt:core:** point at the utils working tree through the workspace protocol ([a257cbe](https://github.com/Eyhenij/rt-tools/commit/a257cbe14307acafc030c0d25c71a67e153c37bd))
- **rt:core:** `@angular/router` is declared in `peerDependencies`. Two of the directives that now live here import it, and it was declared by no package in the kit — anyone installing without an Angular application around it got no warning about the missing peer.

### Features

- **rt:core:** the package now owns everything in the kit that needs Angular but is not a UI component: `RtIconOutlinedDirective`, `RtScrollToElementDirective`, `RtNavigationDirective`, `RtTabQueryParamDirective`, `RtScrollDirective`, `RtEscapeKeyDirective`, `BreakStringPipe`, `SanitizePipe`, `EntityToStringPipe`, `EmptyToDashPipe`, `EqualPipe`, `EqualChainPipe`, `NotEqualPipe`, `NotEqualChainPipe`, `TernaryPipe`, `IsEmailPipe`, `checkIsMatchingValues`, `arraysNotEmptyValidator`, `BreakpointService`, `DeviceDetectorService`, `Breakpoints`, `IBreakpoints`, `OSTypes`, `NAVIGATOR`, `OVERLAY_POSITIONS`, `POSITION_ENUM`, `provideRtUtils` and `isHTMLElement`. They come from `@rt-tools/utils`, which is now framework-agnostic and usable from a Node runtime.
- **rt:core:** `emailValidator` — a `ValidatorFn` over the same email predicate the pipe uses. Reactive forms previously had no email validator in the kit.
- **rt:core:** `IsEmailPipe` is exported for the first time; it existed but was never listed in the pipes barrel and so never shipped.

### BREAKING CHANGES

- **rt:core:** `isNil` and `INullable` are gone. They live in `@rt-tools/utils` — import them from there. They are deliberately not re-exported: a re-export hides which package a symbol belongs to and pulls the source package into the import graph of everything that touches the barrel, which is exactly how `@rt-tools/utils` would end up depending on Angular again. A lint rule now rejects any re-export between `@rt-tools` packages.

## [0.0.5](https://github.com/Eyhenij/rt-tools/compare/rt-core@0.0.4...rt-core@0.0.5) (2026-07-09)

## [0.0.4](https://github.com/Eyhenij/rt-tools/compare/rt-core@0.0.3...rt-core@0.0.4) (2026-06-26)

### Bug Fixes

- terminate leaking RxJS subscriptions with take(1) ([7a73637](https://github.com/Eyhenij/rt-tools/commit/7a736379376153cef2c3b8ff5b9227c7b796e3fc)), closes [#context](https://github.com/Eyhenij/rt-tools/issues/context)

## 0.0.3 (2026-04-25)

## [0.0.2](https://github.com/Eyhenij/rt-tools/compare/0.1.81...0.0.2) (2026-01-02)

### Bug Fixes

- change type and handler of table row event ([b3c4c30](https://github.com/Eyhenij/rt-tools/commit/b3c4c30ef3cf7000daa3523966b0a7b40f7f69b2))
- change type of table row event ([8b73a9e](https://github.com/Eyhenij/rt-tools/commit/8b73a9e9524ba0eb72d76a6373cc289d0ae7b227))
- column base cell copyable component ([5d44251](https://github.com/Eyhenij/rt-tools/commit/5d44251ec05a9771a1c128f721ee0b5877d3e8e6))
- fix action height based on local debug in web-store browser console ([75fd911](https://github.com/Eyhenij/rt-tools/commit/75fd911d7dd2b60ba2682c521cc1a1f4a62d56ef))
- fix position copy-btn logic ([e84ed2e](https://github.com/Eyhenij/rt-tools/commit/e84ed2e94e7e91f521010e940454b28f7a055c46))
- fix scrollable host height for mobile devices ([7c77513](https://github.com/Eyhenij/rt-tools/commit/7c77513224fb02c800e48ebf08cdb65a7d623942))
- fix table pagination ([08d9a12](https://github.com/Eyhenij/rt-tools/commit/08d9a12b04c205053848e08509730cde95dea540))
- fix table row actions position for Apple devices ([ea7c17b](https://github.com/Eyhenij/rt-tools/commit/ea7c17bea54b7abe31f281c2c6ca5fae3ee787c5))
- fix table selector visible and propagation ([15308d1](https://github.com/Eyhenij/rt-tools/commit/15308d1f4408ead99f730561952ca2edd7e793b1))
- placeholder and button add roles ([fe1bde4](https://github.com/Eyhenij/rt-tools/commit/fe1bde47f7b2007e685d8275f2538cbc31f9fd48))
- row table actions position ([9cd18c0](https://github.com/Eyhenij/rt-tools/commit/9cd18c0b37560a443c004bc4fc0606f552839a1f))
- rtIconOutlined directive ([d62608e](https://github.com/Eyhenij/rt-tools/commit/d62608e160cf5fddaae725c63cbce58e6c3068d2))
- table row actions height ([cace356](https://github.com/Eyhenij/rt-tools/commit/cace356c78c1465cbd1890126c3f103d6ba688da))
- use areArraysEqualUnordered in rtui-dynamic-selector for pure comparison ([15878c4](https://github.com/Eyhenij/rt-tools/commit/15878c4524bd652a9ea18f884bf0027b1fb0ea91))

### Features

- add checks in pipe ([c9785d1](https://github.com/Eyhenij/rt-tools/commit/c9785d1b065fd9b80dad3fe617d35c09310e6e1d))
- add copyBtnAlign parameter in props of table-base-cell ([ff02209](https://github.com/Eyhenij/rt-tools/commit/ff0220986c0a91555afae8a31e09a813ca7e12ce))
- add default values fields to type cast helpers ([908a83f](https://github.com/Eyhenij/rt-tools/commit/908a83f7d65c451675f0f848de820cc48bf8fb99))
- add edit field option for dynamic input ([56bc83e](https://github.com/Eyhenij/rt-tools/commit/56bc83e7781557a96fe99cd4626ba3c2db77ea92))
- add has property in chain function ([7d9f4fd](https://github.com/Eyhenij/rt-tools/commit/7d9f4fd1d8e550ae2aa2d763145ea85d2ac2fa0a))
- add has property in chain function export ([802365c](https://github.com/Eyhenij/rt-tools/commit/802365cb4076050148a532d8e161f2818ec7c3e6))
- add isFooterShown flag in aside container ([b2d31ba](https://github.com/Eyhenij/rt-tools/commit/b2d31ba9cab50a928c330f6163c485cb3be02e9d))
- add optimization to image cropper ([e83f0ad](https://github.com/Eyhenij/rt-tools/commit/e83f0addaa3c1ab2a96ea7596612cea55b0d326b))
- add save emitter ([27c510c](https://github.com/Eyhenij/rt-tools/commit/27c510c9d9898cfbce4d36534f5ed012fd6ff959))
- add table border width vars ([2e61f34](https://github.com/Eyhenij/rt-tools/commit/2e61f34228dd9c27ca07c9966c16c68f066eb5de))
- add table filter header row ([2085dcc](https://github.com/Eyhenij/rt-tools/commit/2085dcc664cf03224bc85c416b9d8a8b5abb3550))
- extend table interface ([bed9882](https://github.com/Eyhenij/rt-tools/commit/bed98822e59224d60a1b91b58b64eb7c984b914f))
- implement button component ([74233d0](https://github.com/Eyhenij/rt-tools/commit/74233d09814586eea565852c640e708a6e19ef89))
- implement multi-button component ([38e9a97](https://github.com/Eyhenij/rt-tools/commit/38e9a97231e9c1fcbd2e2991bb0f370e21c79432))
- implement table row click directive and table stop row click directive ([ca576e6](https://github.com/Eyhenij/rt-tools/commit/ca576e6f63604ccd6d377c9e97feabfcb3f57ef6))
- import debounce fn ([d912960](https://github.com/Eyhenij/rt-tools/commit/d912960c7288b5254ac70cc5aad514faec9ad831))
- **rt:store:** add redux devtools integration ([e5f6081](https://github.com/Eyhenij/rt-tools/commit/e5f6081ffe0f3b64c5c97d8f5a7acd757a6a42f7))
- **rt:ui-kit:** implement action bar ([69ac1a0](https://github.com/Eyhenij/rt-tools/commit/69ac1a0afb37d090a9fe11e3d662d8a7437d049b))
- **rt:ui-kit:** implement checkbox ([f12e94c](https://github.com/Eyhenij/rt-tools/commit/f12e94c7cd735f1931bfb59a4efbdd346886b412))

### Reverts

- Revert "Refactor/use input types (#135)" ([4de980a](https://github.com/Eyhenij/rt-tools/commit/4de980ade8e805e596f74a15f6752c6a837d7ffe)), closes [#135](https://github.com/Eyhenij/rt-tools/issues/135)

# Changelog

All notable changes to this project will be documented in this file.

## [0.0.1] - Initial Release

### Added

- `isNil` - Type guard function for null/undefined checks
- `MessageBus` - Event bus for component communication
- `PlatformService` - Service for detecting browser/server platform
- `WINDOW` - Injection token for safe window access
