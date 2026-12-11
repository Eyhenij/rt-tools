# Plan

**Task:** RT-4100 · **Branch:** RT-4100-phone-menu-groups
**Spec:** `docs/specs/ui-kit-v2/page-header-vertical/spec.md`
**Behaviour:** changes
**Путь:** полный · около 80 строк · смена вида кита: заголовок и группа телефонного меню
**Cause:** the phone menu draws the group title as plain text without the icon the model gives, and
keeps the opened section only in a field that starts empty — the card #4100 and `projects/ui-kit-v2/src/lib/components/page-header/rail/rt-page-phone-menu.component.ts`

## Points

- **A:** on a phone the group titles of an opened section are small grey text with no icon, standing
  in one list with the rows 4 px apart, and read as one more row; the burger always opens the list of
  sections, and a person standing on «Брони → Календарь» presses «Брони» once more to see its items.
- **This task reaches:** a group title carries the group icon on the left with the numbers of the
  group title of the mobile menu of the horizontal header — its height and padding, the group colour,
  the gap between icon and label — and each group stands apart from the next by the group gap of the
  mobile menu; the burger opens the items of the section that holds the current page, the current link
  marked, «Назад» on top returns to the sections and stays there while the current section is the
  same; with the current page outside every section with items the list of sections opens, as before.
- **Sign:** the Figma frame of the opened section of the phone menu with two groups approved by the
  owner; the stories «Molecules/Navigation/PageHeaderVertical» `PhoneMenu` and `PhoneMenuNested` at
  the width 375 measured against the frame and approved by the owner; a recording in Safari on the
  iPhone simulator of `PhoneMenuNested`: the burger on «Все брони» opens the items of «Брони».
- **Milestone G of the epic:** RT-4089 — the kit components behave on a phone without the application
  overriding them; this task is its point E.
- **Metric:** нет: the titles had no icon and the menu did not open on the current section.

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | `projects/ui-kit-v2/src/lib/components/page-header/rail/rt-page-phone-menu.component.ts:RtPagePhoneMenuComponent` — a computed id of the first section with a panel whose id stands in `activeIds`, compared as a string; the opened section is a linked signal of that id, so a new `Set` with the same current section keeps what the person opened, and a new current section opens it; «Назад» and a press on a section set it as before; inputs and outputs stay, вызовы не меняются; `projects/ui-kit-v2/src/lib/components/page-header/rail/rt-page-phone-menu.component.html` — each group is a node `rtElem="group"` holding the title and its rows; the title draws the group icon `rtElem="group-icon"` and the label `rtElem="group-label"`; `projects/ui-kit-v2/src/lib/components/page-header/rail/rt-page-phone-menu.component.scss` — `__group` a column with the row gap, groups apart by `--rt-nav-panel-group-gap`, `__group-title` the height, padding and gap of the group title of `rt-page-header-mobile.scss`, `__group-label` truncates |
| Dependencies | the menu imports nothing new: `RtIconComponent` and the view model are imported already; the spec, the stories and the story data import nothing new |
| Coupling | `projects/ui-kit-v2/src/lib/components/page-header/rail/rt-page-phone-menu.component.ts` outgoing 4 → 4; `projects/ui-kit-v2/src/lib/components/page-header/rail/rt-page-phone-menu.component.spec.ts` outgoing 3 → 3; `projects/ui-kit-v2/src/lib/components/page-header/stories/page-header-vertical.stories.ts` outgoing 3 → 3; `projects/ui-kit-v2/src/lib/components/page-header/stories/component/test-page-header-vertical.data.ts` outgoing 3 → 3; cycles none; imports past the entry none |
| Patterns | no pattern: an opened section that starts from the current one is one linked signal over one computed id, and the icon and the group are nodes of the template; nothing is wrapped or chosen by a table |
| Terms | none new: «раздел с панелью», «группа», «Назад» stand in the spec of the vertical header |
| Input | from the header: `activeIds` naming a section with a panel — the menu opens on it, its current link marked; naming only a section without a panel, or nothing — the list of sections; two sections with a panel named — the first in order; a new `Set` with the same current section after «Назад» — the list stays; a new current section while the menu is open — it opens; a group with an icon and a label — both, with a label and no icon — the label alone, with no label — no title, as before. new: SC-UKV-2255…SC-UKV-2256; `projects/ui-kit-v2/src/lib/components/page-header/rail/rt-page-phone-menu.component.spec.ts` |
| Bounds | inputs and outputs of `rt-page-phone-menu` and `rt-page-rail` stay; focus on opening stays on the first row of the column, which is «Назад» in an opened section; the rail and the section panel wider than a phone do not change; the rows of items and of sections keep their look; the mobile menu of the horizontal header is not edited; the icon shows only where the application gives the group an icon |
| Priority | simplicity: the kit opens the current section itself, the application sets nothing |
| Budget | `projects/ui-kit-v2/src/lib/components/page-header/rail/rt-page-phone-menu.component.ts` up to 100 lines; `projects/ui-kit-v2/src/lib/components/page-header/rail/rt-page-phone-menu.component.html` plus 10; `projects/ui-kit-v2/src/lib/components/page-header/rail/rt-page-phone-menu.component.scss` up to 155 lines; new code files: 0; new dependencies: 0 |

## Task footprint

| What | Where |
| --- | --- |
| Specs (правится) | `docs/specs/ui-kit-v2/page-header-vertical/spec.md` |
| Specs (правится) | `docs/specs/ui-kit-v2/page-header-vertical/scenarios.md` |
| Specs (правится) | `docs/specs/ui-kit-v2/page-header-vertical/implementation.md` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/page-header/rail/rt-page-phone-menu.component.ts` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/page-header/rail/rt-page-phone-menu.component.html` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/page-header/rail/rt-page-phone-menu.component.scss` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/page-header/rail/rt-page-phone-menu.component.spec.ts` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/page-header/stories/page-header-vertical.stories.ts` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/page-header/stories/component/test-page-header-vertical.data.ts` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/page-header/CONTEXT.md` |
| Snapshots (правится) | `projects/ui-kit-v2/.storybook/__snapshots__/molecules-navigation-pageheadervertical--phone-menu.png` |
| Snapshots (правится) | `projects/ui-kit-v2/.storybook/__snapshots__/molecules-navigation-pageheadervertical--phone-menu--w768.png` |
| Snapshots (правится) | `projects/ui-kit-v2/.storybook/__snapshots__/molecules-navigation-pageheadervertical--phone-menu-disabled.png` |
| Snapshots (правится) | `projects/ui-kit-v2/.storybook/__snapshots__/molecules-navigation-pageheadervertical--phone-menu-disabled--w768.png` |
| Snapshots (правится) | `projects/ui-kit-v2/.storybook/__snapshots__/molecules-navigation-pageheadervertical--phone-menu-nested.png` |
| Snapshots (правится) | `projects/ui-kit-v2/.storybook/__snapshots__/molecules-navigation-pageheadervertical--phone-menu-nested--w768.png` |
| Plans (правится) | `docs/plans/phone-review-fixes-findings.md` |
| Approvals (правится) | `docs/tasks/RT-4100-phone-menu-groups/approvals.md` |
| Progress (правится) | `docs/tasks/RT-4100-phone-menu-groups/progress.md` |
| Rules | `.claude/skills/kit-approval/`, `.claude/skills/rt-tools-storybook/` |

## What counts as done

- A group title of the phone menu carries the group icon with the numbers of the group title of the
  mobile menu of the horizontal header, and the groups stand apart by its group gap.
- The burger opens the items of the section that holds the current page, and «Назад» stays on the
  sections while the current section is the same; with the current page outside every section with
  items it opens the list of sections.
- The Figma frame and the showcase are approved by the owner, the match is measured.

## Stages

### 1. The mockup

- **Steps:**
    1. Draw the opened section of the phone menu at the width 375 with two groups whose titles carry the icon, with the numbers of the group title and the group gap of the mobile menu, in the Figma file of the second kit, measure it and record the owner's approval with the frame link in the approvals of the task
       Check: `grep -cE "^- \*\*Макет:\*\* «.+» — https://www.figma.com/" docs/tasks/RT-4100-phone-menu-groups/approvals.md` → = 1
- **Readiness sign:** the approvals of the task hold the mockup line.
- **Verified by:** `grep -cE "^- \*\*Макет:\*\*" docs/tasks/RT-4100-phone-menu-groups/approvals.md` — 1.

### 2. The menu

- **Steps:**
    1. Write the specs SC-UKV-2255 and SC-UKV-2256: a group title draws the group icon and the label, a group without an icon draws the label alone, each group is its own node; the menu opens on the first current section with a panel and marks its current link, «Назад» returns to the sections, a new `Set` with the same current section after «Назад» keeps the sections, a new current section opens it, two current sections with a panel open the first, a current section without a panel and no current section open the sections
       Check: `grep -cE "SC-UKV-225[56]" projects/ui-kit-v2/src/lib/components/page-header/rail/rt-page-phone-menu.component.spec.ts` → >= 10
    2. Let `RtPagePhoneMenuComponent` start the opened section from the id of the current section with a panel, wrap each group in its node and draw the group icon in the title with the numbers of the mobile menu, matching the frame
       Check: `set -o pipefail; pnpm exec nx test @rt-tools/ui-kit-v2 --testFile=src/lib/components/page-header/rail/rt-page-phone-menu.component.spec.ts --maxWorkers=2 --skip-nx-cache --output-style=static 2>&1 | grep -o '[0-9]* passed' | tail -1 | grep -o '[0-9]*'` → >= 15
- **Readiness sign:** the phone menu spec is green with SC-UKV-2255 and SC-UKV-2256.
- **Verified by:** the same test command — 15 or more passed.

### 3. The texts, the showcase and the live check

- **Steps:**
    1. Write SC-UKV-2255 and SC-UKV-2256 and the rules into the spec of the vertical header, bind them in its implementation table and say in `CONTEXT.md` of the header that the phone menu opens on the current section with focus on «Назад»
       Check: `set -o pipefail; cat docs/specs/ui-kit-v2/page-header-vertical/scenarios.md docs/specs/ui-kit-v2/page-header-vertical/implementation.md | grep -cE "SC-UKV-225[56]"` → >= 4
    2. Give «Брони» of the story data a second group and every group of it an icon, let `PhoneMenu` and `PhoneMenuDisabled` reach the sections through «Назад» and `PhoneMenuNested` show the section the current page opens, with no play pressing the row «Брони»
       Check: `grep -q 'phone-menu-row"\]\[data-id="bookings"' projects/ui-kit-v2/src/lib/components/page-header/stories/page-header-vertical.stories.ts` → exit 1
    3. Measure `PhoneMenuNested` at the width 375 against the frame, retake the six snapshots of the phone menu, show the stories to the owner and record the match and the showcase approval
       Check: `grep -cE "^- \*\*(Совпадение|Витрина):\*\*" docs/tasks/RT-4100-phone-menu-groups/approvals.md` → = 2
    4. Record the burger of `PhoneMenuNested` in Safari on the iPhone simulator and write a line «кадры меню: …» naming the opened section «Брони», the file of the recording and its times into the progress
       Check: `grep -cE "кадры меню: .*Брони.*[0-9]" docs/tasks/RT-4100-phone-menu-groups/progress.md` → >= 1
- **Readiness sign:** the spec, the stories, the approvals and the recording stand.
- **Verified by:** the check of step 3.1 — 4 or more.

## What this work does not do

- The rail and the section panel wider than a phone: their group titles are not part of the card.
- An input to switch the opening on the current section off: the owner chose the kit to do it itself.
- The icons of the application's groups: the application gives each group an `icon` for the kit to draw
  it; the PR names this in its remaining step.
