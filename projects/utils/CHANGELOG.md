## [0.4.2](https://github.com/Eyhenij/rt-tools/compare/rt-utils%400.4.1...rt-utils%400.4.2) (2026-12-09)

- **RT-3481** Находки oxlint в utils, core и ките: isNil, приведения, схема графиков через anyOf ([#3515](https://github.com/Eyhenij/rt-tools/pull/3515))

## [0.4.1](https://github.com/nickmdf/rt-tools/compare/rt-utils@0.4.0...rt-utils@0.4.1) (2026-10-10)

### Features

- **rt:utils:** импорты переехавшего переставляет инструмент дерева ([8d5beb0](https://github.com/nickmdf/rt-tools/commit/8d5beb0ce4dddeeff431d17561e99296125f9b16)), closes [#220](https://github.com/nickmdf/rt-tools/issues/220)
- **rt:utils:** цвет текста по фону и затемнение цвета перенесены из первого кита ([923020b](https://github.com/nickmdf/rt-tools/commit/923020b0d5ecd40cc05268dece90f911a01749d9)), closes [#rrggbb](https://github.com/nickmdf/rt-tools/issues/rrggbb)

# [0.4.0](https://github.com/nickmdf/rt-tools/compare/rt-utils@0.3.2...rt-utils@0.4.0) (2026-09-03)

### Bug Fixes

- **rt:agent-kit:** правило приставки типа говорит про T, а узловые глобали доходят до серверных проектов ([a0bd361](https://github.com/nickmdf/rt-tools/commit/a0bd361c1c6df5e8aeb3c5efc032b3dfc75fb1ce))

### Features

- **rt:message-bus:** админка заводится каркасом, входом и оболочкой с меню ([7736c6c](https://github.com/nickmdf/rt-tools/commit/7736c6cf9f79e335c550ca5e41764ba265c23c75))

### BREAKING CHANGES

- **rt:utils:** импорты переехавшего переставляет `pnpm run migrate:utils-imports <каталог>`: он берёт каталог, обходит
  его файлы кода и меняет адрес пакета у тех объявлений, где стоят только уехавшие имена, а смешанные делит надвое.
  Приложения он не знает: единственное его знание о предмете — таблица «имя → пакет», и переименование перечисления
  положений едет вместе с адресом. `--dry` называет то же, ничего не записав; импорт пакета целиком он не трогает и
  называет отдельной строкой — разделить его нечем.

- **rt:utils:** псевдонимы типа получили приставку `T`: в этом дереве `I` носит интерфейс, а `T` — псевдоним типа, и
  правило линтера требует именно её. Псевдонимов под прежними именами не оставлено — у символа одно имя, и переход
  состоит в правке импортов. Переименовано 17:

    - `FilterOperatorType` → `TFilterOperatorType`
    - `IAnyObject` → `TAnyObject`
    - `IComparatorType` → `TComparatorType`
    - `IEmptyObject` → `TEmptyObject`
    - `IHasScopeType` → `THasScopeType`
    - `IIntersectionType` → `TIntersectionType`
    - `IModify` → `TModify`
    - `INullable` → `TNullable`
    - `IOptional` → `TOptional`
    - `IPartialOmit` → `TPartialOmit`
    - `IScriptable` → `TScriptable`
    - `IScriptableAndArray` → `TScriptableAndArray`
    - `IScriptableAndArrayOptions` → `TScriptableAndArrayOptions`
    - `IScriptableAndScriptableOptions` → `TScriptableAndScriptableOptions`
    - `IScriptableOptions` → `TScriptableOptions`
    - `IValuesType` → `TValuesType`
    - `ListSortOrderType` → `TListSortOrderType`

- **rt:utils:** перечисления получили приставку `E` и имя в PascalCase: приставка рода в этом дереве одна на все
  объявления, и правило линтера требует её у перечисления так же, как у интерфейса и псевдонима типа. Значения внутри
  перечислений не тронуты. Переименовано 3:

    - `FILTER_OPERATOR_TYPE_ENUM` → `EFilterOperatorType`
    - `HAS_OWN_SCOPE_ENUM` → `EHasOwnScope`
    - `LIST_SORT_ORDER_ENUM` → `EListSortOrder`

## [0.3.2](https://github.com/nickmdf/rt-tools/compare/rt-utils@0.3.1...rt-utils@0.3.2) (2026-08-10)

## [0.3.1](https://github.com/nickmdf/rt-tools/compare/rt-utils@0.3.0...rt-utils@0.3.1) (2026-08-02)

# [0.3.0](https://github.com/nickmdf/rt-tools/compare/rt-utils@0.2.0...rt-utils@0.3.0) (2026-08-02)

### Code Refactoring

- prefix the interfaces and generic type helpers with I ([bcb5e76](https://github.com/nickmdf/rt-tools/commit/bcb5e76c064b82d46f152a6af807b94b2010384d)), closes [#234](https://github.com/nickmdf/rt-tools/issues/234)

### BREAKING CHANGES

- every renamed type is part of the published surface.
  `import { Nullable } from '@rt-tools/utils'` becomes
  `import { INullable } from '@rt-tools/utils'`, and likewise for the rest.
  No aliases are left behind — a symbol keeps exactly one name.

Co-Authored-By: Claude Opus 5 (1M context) <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01CkpaW5obf3ezRvTHYaDw2i

## [0.0.8](https://github.com/nickmdf/rt-tools/compare/rt-utils@0.0.7...rt-utils@0.0.8) (2026-07-14)

### BREAKING CHANGES

- **rt:utils:** the interfaces and generic type helpers are `I`-prefixed, matching the convention the rest of the workspace already follows: `Nullable` → `INullable`, `Optional` → `IOptional`, `PartialOmit` → `IPartialOmit`, `Modify` → `IModify`, `IntersectionType` → `IIntersectionType`, `ValuesType` → `IValuesType`, `AnyObject` → `IAnyObject`, `EmptyObject` → `IEmptyObject`, `ComparatorType` → `IComparatorType`, `Scriptable*` → `IScriptable*`, `ListState` → `IListState`, `SortModel` → `ISortModel`, `PageModel` → `IPageModel`, `FilterModel` → `IFilterModel`. String-literal unions keep their `*Type` suffix and are untouched.

# [0.2.0](https://github.com/nickmdf/rt-tools/compare/rt-utils@0.1.1...rt-utils@0.2.0) (2026-08-02)

### Bug Fixes

- **rt:utils:** correct the surprising contracts in the function surface ([7d747a2](https://github.com/nickmdf/rt-tools/commit/7d747a28ecaca323a1b3bad98aa593d282c5ed9a)), closes [#228](https://github.com/nickmdf/rt-tools/issues/228)
- **rt:utils:** make the coverage gate fire instead of erroring out ([7fb8a2d](https://github.com/nickmdf/rt-tools/commit/7fb8a2da27b4bd1a25a48019ee824add8fdc3c94)), closes [#224](https://github.com/nickmdf/rt-tools/issues/224)

* **rt:utils:** `isEmptyArray`, `isEmptyString` and `isEmptyObject` accept a nullish value and report it as empty instead of throwing a `TypeError`
* **rt:utils:** `formatDate` renders a token that appears more than once every time it appears — `dd/dd` used to emit a raw placeholder for the second one
* **rt:utils:** `parseDate` reads a token that appears more than once; each occurrence now gets its own capture group

### BREAKING CHANGES

- **rt:utils:** `areObjectsEqual` returns `false` for an array compared
  against a non-array, `isDateValid(new Date(0))` is now `true`, and
  `dateStringToDate` returns an Invalid Date instead of the current date
  when it cannot parse its input. A caller that wants the old fallback
  writes it out: `isDate(parsed) ? parsed : new Date()`.

Co-Authored-By: Claude Opus 5 (1M context) <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01CkpaW5obf3ezRvTHYaDw2i

- **rt:utils:** `areObjectsEqual` returns `false` when one side is an array and the other is not. `[1]` and `{ 0: 1 }` used to compare equal because only a pair of arrays took the array path.
- **rt:utils:** `isDateValid(new Date(0))` is `true` — the Unix epoch is a real instant. The check was `Boolean(date.getTime())`. The function now delegates to `isDate` and agrees with it on every input; prefer `isDate` in new code.
- **rt:utils:** `dateStringToDate` returns an Invalid Date for input it cannot parse, instead of the current date, matching `parseDate` and `parseISO`. To keep the old behaviour: `const value: Date = isDate(parsed) ? parsed : new Date();`

### Code Refactoring

- **rt:utils:** every exported function now lives in its own directory alongside its spec and a `CONTEXT.md` describing its contract and edge cases; coverage over `lib/functions` is 100% and enforced by a `coverageThreshold`. The published surface is unchanged.

### Features

- **rt:utils:** `formatDate` and `parseDate` read single-quoted text as a literal in both directions (`"'Issued on' dd.MM.yyyy"`), with `''` for an apostrophe. Without it every letter in a format is a token, so literal words could not be expressed.
- **rt:utils:** `dateStringToDate` returns a copy of a `Date` argument rather than the same reference

## [0.1.1](https://github.com/nickmdf/rt-tools/compare/rt-utils@0.1.0...rt-utils@0.1.1) (2026-08-02)

### Bug Fixes

- **rt:utils:** declare tslib, and check the manifest covers what the build imports ([83c3bce](https://github.com/nickmdf/rt-tools/commit/83c3bce6a9305853b94285543f851aa08ad62a7e))

# [0.1.0](https://github.com/nickmdf/rt-tools/compare/rt-utils@0.0.9...rt-utils@0.1.0) (2026-08-02)

### Code Refactoring

- **rt:utils:** strip the Angular-bound surface out of the package ([f067de1](https://github.com/nickmdf/rt-tools/commit/f067de1cf1fa16f2b743ac0b0b735879e6b5e20c)), closes [#220](https://github.com/nickmdf/rt-tools/issues/220)

### BREAKING CHANGES

- **rt:utils:** directives, pipes, validators, BreakpointService,
  DeviceDetectorService, Breakpoints, NAVIGATOR, OVERLAY_POSITIONS, POSITION_ENUM,
  provideRtUtils and isHTMLElement no longer ship from @rt-tools/utils. They move
  to @rt-tools/core.

### BREAKING CHANGES

- **rt:utils:** the package no longer ships anything that needs Angular. Six directives, ten pipes, both validators, `BreakpointService`, `DeviceDetectorService`, `Breakpoints`, `IBreakpoints`, `NAVIGATOR`, `OVERLAY_POSITIONS`, `POSITION_ENUM`, `provideRtUtils` and `isHTMLElement` move to `@rt-tools/core` — import them from there. No re-export shim is provided: one would put Angular back into this package's import graph, which is the whole point of the split.
- **rt:utils:** `@angular/common`, `@angular/core`, `@angular/forms`, `@angular/cdk`, `@angular/platform-browser`, `rxjs` and `@rt-tools/core` are gone from the dependency lists. The package now depends on `tslib` alone and declares no peers.

### Features

- **rt:utils:** `isNil` and `INullable` now live here rather than in `@rt-tools/core`, so the pure functions built on them no longer reach into an Angular package. `@rt-tools/core` no longer exports them at all — import them from `@rt-tools/utils`.
- **rt:utils:** `isEmail` no longer builds a `FormControl` to reach `Validators.email`; it tests the same pattern directly and exports it as `EMAIL_REGEXP`. Verdicts are unchanged, including that an empty value counts as valid — a spec now pins that.
- **rt:utils:** the package now ships both CommonJS and ESM behind an `exports` map, so a consumer compiling to CommonJS can `require()` it. It previously shipped ESM-only with `"type": "module"`, which no amount of removing Angular would have made loadable there. `main` points at the CommonJS entry, `module` and `types` at the ESM one.

## [0.0.9](https://github.com/nickmdf/rt-tools/compare/rt-utils@0.0.7...rt-utils@0.0.9) (2026-07-28)

### Bug Fixes

- **rt:utils:** stop pulling `@angular/material/tooltip` into the bundle — the package now imports only what its peer list declares, so consumers without Angular Material can build again

### BREAKING CHANGES

- **rt:utils:** `RtHideTooltipDirective` no longer ships from `@rt-tools/utils`; it moved to `@rt-tools/ui-kit`, where Material is already a peer dependency. Import it from `@rt-tools/ui-kit` instead

## [0.0.7](https://github.com/nickmdf/rt-tools/compare/rt-utils@0.0.6...rt-utils@0.0.7) (2026-07-09)

## 0.0.6 (2026-04-26)

## [0.0.5](https://github.com/nickmdf/rt-tools/compare/0.1.81...0.0.5) (2026-01-08)

## [0.0.4](https://github.com/nickmdf/rt-tools/compare/0.1.81...0.0.4) (2026-01-02)

## [0.0.3](https://github.com/nickmdf/rt-tools/compare/0.1.81...0.0.3) (2026-01-02)

## [0.0.2](https://github.com/nickmdf/rt-tools/compare/0.1.81...0.0.2) (2026-01-02)

### Bug Fixes

- change type and handler of table row event ([b3c4c30](https://github.com/nickmdf/rt-tools/commit/b3c4c30ef3cf7000daa3523966b0a7b40f7f69b2))
- change type of table row event ([8b73a9e](https://github.com/nickmdf/rt-tools/commit/8b73a9e9524ba0eb72d76a6373cc289d0ae7b227))
- column base cell copyable component ([5d44251](https://github.com/nickmdf/rt-tools/commit/5d44251ec05a9771a1c128f721ee0b5877d3e8e6))
- fix action height based on local debug in web-store browser console ([75fd911](https://github.com/nickmdf/rt-tools/commit/75fd911d7dd2b60ba2682c521cc1a1f4a62d56ef))
- fix position copy-btn logic ([e84ed2e](https://github.com/nickmdf/rt-tools/commit/e84ed2e94e7e91f521010e940454b28f7a055c46))
- fix scrollable host height for mobile devices ([7c77513](https://github.com/nickmdf/rt-tools/commit/7c77513224fb02c800e48ebf08cdb65a7d623942))
- fix table pagination ([08d9a12](https://github.com/nickmdf/rt-tools/commit/08d9a12b04c205053848e08509730cde95dea540))
- fix table row actions position for Apple devices ([ea7c17b](https://github.com/nickmdf/rt-tools/commit/ea7c17bea54b7abe31f281c2c6ca5fae3ee787c5))
- fix table selector visible and propagation ([15308d1](https://github.com/nickmdf/rt-tools/commit/15308d1f4408ead99f730561952ca2edd7e793b1))
- placeholder and button add roles ([fe1bde4](https://github.com/nickmdf/rt-tools/commit/fe1bde47f7b2007e685d8275f2538cbc31f9fd48))
- row table actions position ([9cd18c0](https://github.com/nickmdf/rt-tools/commit/9cd18c0b37560a443c004bc4fc0606f552839a1f))
- rtIconOutlined directive ([d62608e](https://github.com/nickmdf/rt-tools/commit/d62608e160cf5fddaae725c63cbce58e6c3068d2))
- table row actions height ([cace356](https://github.com/nickmdf/rt-tools/commit/cace356c78c1465cbd1890126c3f103d6ba688da))
- use areArraysEqualUnordered in rtui-dynamic-selector for pure comparison ([15878c4](https://github.com/nickmdf/rt-tools/commit/15878c4524bd652a9ea18f884bf0027b1fb0ea91))

### Features

- add checks in pipe ([c9785d1](https://github.com/nickmdf/rt-tools/commit/c9785d1b065fd9b80dad3fe617d35c09310e6e1d))
- add copyBtnAlign parameter in props of table-base-cell ([ff02209](https://github.com/nickmdf/rt-tools/commit/ff0220986c0a91555afae8a31e09a813ca7e12ce))
- add default values fields to type cast helpers ([908a83f](https://github.com/nickmdf/rt-tools/commit/908a83f7d65c451675f0f848de820cc48bf8fb99))
- add edit field option for dynamic input ([56bc83e](https://github.com/nickmdf/rt-tools/commit/56bc83e7781557a96fe99cd4626ba3c2db77ea92))
- add has property in chain function ([7d9f4fd](https://github.com/nickmdf/rt-tools/commit/7d9f4fd1d8e550ae2aa2d763145ea85d2ac2fa0a))
- add has property in chain function export ([802365c](https://github.com/nickmdf/rt-tools/commit/802365cb4076050148a532d8e161f2818ec7c3e6))
- add isFooterShown flag in aside container ([b2d31ba](https://github.com/nickmdf/rt-tools/commit/b2d31ba9cab50a928c330f6163c485cb3be02e9d))
- add optimization to image cropper ([e83f0ad](https://github.com/nickmdf/rt-tools/commit/e83f0addaa3c1ab2a96ea7596612cea55b0d326b))
- add save emitter ([27c510c](https://github.com/nickmdf/rt-tools/commit/27c510c9d9898cfbce4d36534f5ed012fd6ff959))
- add table border width vars ([2e61f34](https://github.com/nickmdf/rt-tools/commit/2e61f34228dd9c27ca07c9966c16c68f066eb5de))
- add table filter header row ([2085dcc](https://github.com/nickmdf/rt-tools/commit/2085dcc664cf03224bc85c416b9d8a8b5abb3550))
- extend table interface ([bed9882](https://github.com/nickmdf/rt-tools/commit/bed98822e59224d60a1b91b58b64eb7c984b914f))
- implement button component ([74233d0](https://github.com/nickmdf/rt-tools/commit/74233d09814586eea565852c640e708a6e19ef89))
- implement multi-button component ([38e9a97](https://github.com/nickmdf/rt-tools/commit/38e9a97231e9c1fcbd2e2991bb0f370e21c79432))
- implement table row click directive and table stop row click directive ([ca576e6](https://github.com/nickmdf/rt-tools/commit/ca576e6f63604ccd6d377c9e97feabfcb3f57ef6))
- import debounce fn ([d912960](https://github.com/nickmdf/rt-tools/commit/d912960c7288b5254ac70cc5aad514faec9ad831))
- **rt:store:** add redux devtools integration ([e5f6081](https://github.com/nickmdf/rt-tools/commit/e5f6081ffe0f3b64c5c97d8f5a7acd757a6a42f7))
- **rt:ui-kit:** implement action bar ([69ac1a0](https://github.com/nickmdf/rt-tools/commit/69ac1a0afb37d090a9fe11e3d662d8a7437d049b))
- **rt:ui-kit:** implement checkbox ([f12e94c](https://github.com/nickmdf/rt-tools/commit/f12e94c7cd735f1931bfb59a4efbdd346886b412))

### Reverts

- Revert "Refactor/use input types (#135)" ([4de980a](https://github.com/nickmdf/rt-tools/commit/4de980ade8e805e596f74a15f6752c6a837d7ffe)), closes [#135](https://github.com/nickmdf/rt-tools/issues/135)

# Changelog

All notable changes to this project will be documented in this file.

## [0.0.1] - Initial Release

### Added

- Utility functions (isEqual, isNumber, isString, isEmpty, debounce, etc.)
- Pipes (BreakStringPipe, SanitizePipe, EqualPipe, TernaryPipe, etc.)
- Directives (RtIconOutlinedDirective, ScrollToElementDirective, etc.)
- Services (BreakpointService, DeviceDetectorService)
- Validators (comparison, arrays-not-empty)
- Helper classes (TypeCastHelper, BaseMapper)
- Constants and enums
- `provideRtUtils()` function for dependency injection
