# План

**Task:** RT-3912 · **Branch:** RT-3912-epic-merge-main
**Spec:** `docs/specs/ui-kit-v2/sheet-stack/spec.md`
**Behaviour:** changes
**Путь:** лёгкий · 80 строк · API и вид не меняются

## Точки

- **A:** выключенная палитра цвета записывает цвет из открытой панели; PR эпика конфликтует с main
- **This task reaches:** палитра, выключенная при открытой панели, цвет не пишет; номера сценариев эпика не спорят с main
- **Sign:** тест палитры SC-UKV-2140; после слияния задачи PR эпика #3809 без конфликтов, его проверки зелёные
- **Milestone G of the epic:** правки эпика влиты в главную ветку
- **Metric:** нет: исправление ошибки

## Решение

Решения нет: правка — одно условие в готовом методе палитры и новые номера сценариев, новых символов и файлов кода нет.

## След задачи

Вид ни одного файла кита из этой таблицы не меняется.

| What | Where |
| --- | --- |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/color-palette/rt-color-palette.component.ts` |
| Tests (правится) | `projects/ui-kit-v2/src/lib/components/color-palette/rt-color-palette-sheet-pick.spec.ts` |
| Tests (правится) | `projects/ui-kit-v2/src/lib/components/aside/header/rt-aside-header-sheet-actions-look.spec.ts` |
| Tests (правится) | `projects/ui-kit-v2/src/lib/components/aside/rt-aside-sheet-actions-list.spec.ts` |
| Tests (правится) | `projects/ui-kit-v2/src/lib/components/popover/rt-popover-sheet-options.directive.spec.ts` |
| Tests (правится) | `projects/ui-kit-v2/src/lib/components/date-range/rt-date-range-sheet-footer.spec.ts` |
| Tests (правится) | `projects/ui-kit-v2/src/lib/components/date-picker/rt-date-picker-sheet-footer.spec.ts` |
| Tests (правится) | `projects/ui-kit-v2/src/lib/components/select/rt-select-sheet-pick.spec.ts` |
| Tests (правится) | `projects/ui-kit-v2/src/lib/components/multiselect/rt-multiselect-sheet-review.spec.ts` |
| Tests (правится) | `projects/ui-kit-v2/src/lib/components/autocomplete/rt-autocomplete-sheet-pick.spec.ts` |
| Tests (правится) | `projects/ui-kit-v2/src/lib/components/dynamic-selector/rt-dynamic-selector-sheet.spec.ts` |
| Tests (правится) | `projects/ui-kit-v2/src/lib/components/bottom-sheet/rt-bottom-sheet-focus.spec.ts` |
| Tests (правится) | `apps/auth-example-e2e/src/locale-sheet.spec.ts` |
| Specs (правится) | `docs/specs/ui-kit-v2/aside/sheet-actions/scenarios.md` |
| Specs (правится) | `docs/specs/ui-kit-v2/aside/sheet-actions/implementation.md` |
| Specs (правится) | `docs/specs/ui-kit-v2/sheet-stack/scenarios.md` |
| Specs (правится) | `docs/specs/ui-kit-v2/date-range/scenarios.md` |
| Specs (правится) | `docs/specs/ui-kit-v2/scenarios.md` |
| Plans (правится) | `docs/plans/sheet-actions-layout.md` |

## Что считается сделанным

- Палитра, выключенная при открытой панели своего цвета, по «Применить» закрывает панель и цвет не пишет.
- Одиннадцать сценариев эпика названы SC-UKV-2131…2141 в описаниях и в тестах.
- В плане эпика стоит строка RT-3912.

## Этапы

### 1. Номера сценариев

- **Steps:**
    1. Одиннадцать сценариев эпика стоят под новыми номерами
       Check: `awk '/^### SC-UKV-21(3[1-9]|4[01]) /{n++} END{print n+0}' docs/specs/ui-kit-v2/aside/sheet-actions/scenarios.md docs/specs/ui-kit-v2/sheet-stack/scenarios.md docs/specs/ui-kit-v2/date-range/scenarios.md` → = 11
    2. Тесты этих сценариев названы новыми номерами
       Check: `set -o pipefail; grep -rlE "SC-UKV-21(3[1-9]|4[01])" projects/ui-kit-v2/src apps --include='*.spec.ts' | awk 'END{print NR}'` → >= 11
- **Readiness sign:** новые номера стоят и в описаниях, и в тестах.
- **Verified by:** те же вызовы — «11» и не меньше «11».

### 2. Палитра цвета

- **Steps:**
    1. Выключенная палитра цвет не пишет
       Check: `set -o pipefail; pnpm exec nx test @rt-tools/ui-kit-v2 --skip-nx-cache --output-style=stream --testFile=rt-color-palette-sheet-pick --testNamePattern=SC-UKV-2140 --maxWorkers=2 2>&1 | grep -Eo '[0-9]+ passed' | tail -1 | awk '{print $1}'` → >= 1
    2. В составе плана эпика стоит RT-3912
       Check: `grep -cE "^\| 12 +\| RT-3912 " docs/plans/sheet-actions-layout.md` → = 1
- **Readiness sign:** тест палитры зелёный, строка в плане эпика есть.
- **Verified by:** те же вызовы — не меньше «1» и «1».

## Чего эта работа не делает

- PR эпика в main не вливается.
