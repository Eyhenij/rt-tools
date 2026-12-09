# Plan

**Task:** RT-4098 · **Branch:** RT-4098-menu-confirm-no-flash
**Spec:** `docs/specs/ui-kit-v2/popover-sheet/spec.md`
**Behaviour:** changes
**Путь:** полный · около 100 строк · новый экспорт помощника шторки и правка стилей меню
**Cause:** an item with a confirmation in the phone sheet of `rt-menu` leaves the menu open on a tap
and shows nothing while the code of the confirmation window comes over the network, so the sheet
stands open until the code arrives and the window rises over it later; measured on 09.12 in Safari on
the iPhone simulator, story «MenuSheet / Sheet», code delayed 1.5 s by a proxy: after the tap the sheet
stood unchanged about 1.5 s with the item highlighted — the card #4098,
`projects/ui-kit-v2/src/lib/components/menu/rt-menu-item.component.ts` (`onActivate` keeps the menu
open), and the owner's word in the grill «Шторка уезжает сразу (Recommended)».

## Points

- **A:** on a phone a tap on «Удалить» in the actions sheet leaves the sheet standing as if nothing
  happened until the code of the window arrives; then the window rises over the dimmed sheet.
- **This task reaches:** the tap sends the sheet down at once, the window rises on the page without
  the sheet; the code of the window is already there when the menu opened, so no pause stands between
  them. «Отмена» closes the window and the menu stays closed.
- **Sign:** the screen recording of the tap in the story «MenuSheet / Sheet» in Safari on the iPhone
  simulator, frames read one by one: after the tap no frame shows the sheet under the window and no
  frame shows an empty frame of a window; the same with the code delayed 1.5 s by the proxy.
- **Milestone G of the epic:** RT-4089 — the kit components behave on a phone without the
  application overriding them; this task is its point C.
- **Metric:** нет: the sheet stood open while the window loaded.

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | `projects/ui-kit-v2/src/lib/components/menu/rt-menu.component.ts:onConfirm` вызовы не меняются — an item of the sheet that starts waiting for its window closes the menu; `projects/ui-kit-v2/src/lib/components/menu/rt-menu.component.ts:#closeOrHoldSheet` вызовы не меняются — hides the waiting sheet by sliding it down instead of the class that hid it at once; `projects/ui-kit-v2/src/lib/components/popover/rt-popover-sheet.helper.ts:rtHoldPopoverSheet` — slides an open sheet out and back in without removing it, so the item inside lives until the answer; `projects/ui-kit-v2/src/lib/components/menu/rt-menu-item.component.ts:RtMenuItemComponent` вызовы не меняются — an item with a question asks for the code of the window when it is drawn |
| Dependencies | the menu imports the sheet helper as now; the helper imports nothing new and knows nothing of the menu; the item imports nothing new; the window and the dialog service are not edited |
| Coupling | `projects/ui-kit-v2/src/lib/components/menu/rt-menu.component.ts` outgoing 8 → 8; `projects/ui-kit-v2/src/lib/components/menu/rt-menu-item.component.ts` outgoing 11 → 11; `projects/ui-kit-v2/src/lib/components/popover/rt-popover-sheet.helper.ts` outgoing 4 → 4; `projects/ui-kit-v2/src/lib/components/menu/rt-menu-sheet.spec.ts` outgoing 8 → 8; `projects/ui-kit-v2/src/lib/components/menu/rt-menu-item-confirm-lazy.spec.ts` outgoing 4 → 4; cycles none; imports past an entry none |
| Patterns | Facade — `projects/ui-kit-v2/src/lib/components/popover/rt-popover-sheet.helper.ts:rtHoldPopoverSheet`, the menu holds the sheet through the same helper that opens and closes it, without the internals of the bottom sheet; dropped: setting the input `open` of the sheet component from the menu, which would tie the menu to the component behind the helper |
| Terms | no new words: sheet, item with a confirmation and the waiting of the menu stand in the spec of the popover sheet and of the template slots |
| Input | a tap on an item with a question in the sheet, on one without a question, on a disabled one; the answers «Подтвердить», «Отмена» and a closed window; the code of the window not yet come and come. SC-UKV-1747, `projects/ui-kit-v2/src/lib/components/menu/rt-menu-sheet.spec.ts`; new: SC-UKV-2243, `projects/ui-kit-v2/src/lib/components/menu/rt-menu-item-confirm-lazy.spec.ts` |
| Bounds | the inputs and outputs of `rt-menu` and `rt-menu-item` stay; a confirmed choice emits `selected` once, a cancelled one nothing; the panel by the button on a wide screen keeps its behaviour; the look of the kit does not change — the sheet leaves by the same slide it uses after any choice, and no frame is drawn; the kit files the approval check counts are `projects/ui-kit-v2/src/lib/components/menu/rt-menu.component.ts`, `projects/ui-kit-v2/src/lib/components/menu/rt-menu.component.scss`, `projects/ui-kit-v2/src/lib/components/menu/rt-menu-item.component.ts` and `projects/ui-kit-v2/src/lib/components/popover/rt-popover-sheet.helper.ts` |
| Priority | reliability over saving a request: the confirmed choice must reach the consumer after the sheet left, and the code of the window is asked when the menu opens, not at the start of the application |
| Budget | `projects/ui-kit-v2/src/lib/components/menu/rt-menu.component.ts` up to 510 lines; `projects/ui-kit-v2/src/lib/components/menu/rt-menu-item.component.ts` up to 400 lines; `projects/ui-kit-v2/src/lib/components/popover/rt-popover-sheet.helper.ts` up to 345 lines; `projects/ui-kit-v2/src/lib/components/menu/rt-menu.component.scss` up to 48 lines; new code files: 0; new dependencies: 0 |

## Task footprint

| What | Where |
| --- | --- |
| Specs (правится) | `docs/specs/ui-kit-v2/popover-sheet/spec.md`, `docs/specs/ui-kit-v2/popover-sheet/scenarios.md` |
| Specs | `docs/specs/ui-kit-v2/template-slots/spec.md` |
| Laws | `docs/constitution/verifiability.md` |
| Rules | `.claude/skills/ui-component-tests/SKILL.md` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/menu/rt-menu.component.ts`, `projects/ui-kit-v2/src/lib/components/menu/rt-menu.component.scss`, `projects/ui-kit-v2/src/lib/components/menu/rt-menu-item.component.ts`, `projects/ui-kit-v2/src/lib/components/popover/rt-popover-sheet.helper.ts`, `projects/ui-kit-v2/src/lib/components/menu/rt-menu-sheet.spec.ts`, `projects/ui-kit-v2/src/lib/components/menu/rt-menu-item-confirm-lazy.spec.ts` |
| Code | `projects/ui-kit-v2/src/lib/components/bottom-sheet/rt-bottom-sheet.component.ts`, `projects/ui-kit-v2/src/lib/components/dialog/rt-dialog.service.ts` |

## What counts as done

- A tap on an item with a question in the phone sheet closes the menu and slides the sheet down; the
  window rises without the sheet under it; «Подтвердить» runs the action once, «Отмена» runs nothing,
  and the menu stays closed.
- An item with a question asks for the code of the window when it is drawn; a tap after that opens
  the window at once.
- The spec of the popover sheet says both under SC-UKV-1747 and SC-UKV-2243.
- The recording of the tap in Safari on the iPhone simulator has no frame with the sheet under the
  window and no frame with an empty window, with and without the delay of the code.

## Stages

### 1. The sheet leaves on the tap

- **Steps:**
    1. Rewrite the SC-UKV-1747 specs of the sheet: the tap closes the menu and slides the sheet out,
       «Подтвердить» gives the choice once, «Отмена» gives nothing and leaves no sheet
       Check: `grep -c "SC-UKV-1747" projects/ui-kit-v2/src/lib/components/menu/rt-menu-sheet.spec.ts` → >= 4
    2. Add `rtHoldPopoverSheet` to the sheet helper and let the menu close on the waiting of a sheet item
       and hold the sheet by it
       Check: `set -o pipefail; pnpm exec nx test @rt-tools/ui-kit-v2 --testFile=src/lib/components/menu/rt-menu-sheet.spec.ts --maxWorkers=2 --skip-nx-cache --output-style=static 2>&1 | grep -o '[0-9]* passed' | grep -o '[0-9]*'` → >= 13
- **Readiness sign:** the sheet specs pass 13 tests or more, the sheet leaves on the tap.
- **Verified by:** `set -o pipefail; pnpm exec nx test @rt-tools/ui-kit-v2 --testFile=src/lib/components/menu/rt-menu-sheet.spec.ts --maxWorkers=2 --skip-nx-cache --output-style=static 2>&1 | grep -o '[0-9]* passed' | grep -o '[0-9]*'` — a number of 13 or more.

### 2. The code of the window comes with the menu

- **Steps:**
    1. Write the spec SC-UKV-2243: an item with a question asks for the code of the window when drawn,
       a disabled one and one without a question do not
       Check: `grep -c "SC-UKV-2243" projects/ui-kit-v2/src/lib/components/menu/rt-menu-item-confirm-lazy.spec.ts` → >= 1
    2. Let `RtMenuItemComponent` ask for the code of the window when it carries a question and is not
       disabled
       Check: `set -o pipefail; pnpm exec nx test @rt-tools/ui-kit-v2 --testFile=src/lib/components/menu/rt-menu-item-confirm-lazy.spec.ts --maxWorkers=2 --skip-nx-cache --output-style=static 2>&1 | grep -o '[0-9]* passed' | grep -o '[0-9]*'` → >= 10
- **Readiness sign:** the lazy specs pass 10 tests or more.
- **Verified by:** `set -o pipefail; pnpm exec nx test @rt-tools/ui-kit-v2 --testFile=src/lib/components/menu/rt-menu-item-confirm-lazy.spec.ts --maxWorkers=2 --skip-nx-cache --output-style=static 2>&1 | grep -o '[0-9]* passed' | grep -o '[0-9]*'` — a number of 10 or more.

### 3. The spec and the live recording

- **Steps:**
    1. Write SC-UKV-1747 anew and SC-UKV-2243 into the scenarios of the popover sheet and the sentence
       about the leaving sheet into its spec
       Check: `grep -c "SC-UKV-2243" docs/specs/ui-kit-v2/popover-sheet/scenarios.md` → >= 1
    2. Record the tap in the story «MenuSheet / Sheet» in Safari on the iPhone simulator, with and
       without the 1.5 s delay of the code, and write the frames into the progress
       Check: `grep -c "кадры нажатия" docs/tasks/RT-4098-menu-confirm-no-flash/progress.md` → >= 1
- **Readiness sign:** the spec names the behaviour, and the recordings have no frame with the sheet
  under the window or an empty window.
- **Verified by:** `grep -c "SC-UKV-2243" docs/specs/ui-kit-v2/popover-sheet/scenarios.md` — 1 or more.

## What this work does not do

- The panel by the button on a wide screen keeps the menu under the window, as now.
- Nothing of the other tasks of the epic RT-4089; the weight of the lines of the confirmation sheet is
  RT-4101.
