# Plan

**Task:** RT-4100 · **Branch:** RT-4100-phone-menu-groups
**Spec:** `docs/specs/ui-kit-v2/page-header-vertical/spec.md`
**Behaviour:** changes
**Путь:** полный · около 110 строк · смена вида кита: название группы вертикального меню, открытие меню телефона на текущем разделе
**Cause:** the vertical menu draws the group title as small grey text without the icon the model gives, and
the phone menu keeps the opened section only in a field that starts empty — the card #4100 and `projects/ui-kit-v2/src/lib/components/page-header/rail/rt-page-phone-menu.component.ts`

## Points

- **A:** in the vertical menu — the phone menu and the section panel of the rail on a wide screen — the
  group titles are grey text 12 medium with no icon and read as one more row, in the owner's words
  «пока сливается»; the burger always opens the list of sections, and a person standing on
  «Брони → Календарь» presses «Брони» once more to see its items.
- **This task reaches:** in the phone menu and in the section panel of the rail a group title carries the
  group icon 16 on the left and the label in the primary text colour, 16 semibold, as the approved frame
  draws it; in the phone menu the groups stand apart by 32; the burger opens the items of the section
  that holds the current page, the current link marked, «Назад» on top returns to the sections and stays
  there while the current section is the same; with the current page outside every section with items
  the list of sections opens, as before. The horizontal header and the profile menu keep their look.
- **Sign:** the Figma frames 11a, 12 and 2 approved by the owner («одобряю макет»); the stories
  «Molecules/Navigation/PageHeaderVertical» `PhoneMenuNested` at 375 and `PanelOpen` measured against the
  frames and approved by the owner; a recording in Safari on the iPhone simulator of `PhoneMenuNested`:
  the burger on «Все брони» opens the items of «Брони».
- **Milestone G of the epic:** RT-4089 — the kit components behave on a phone without the application
  overriding them; this task is its point E.
- **Metric:** нет: the titles had no icon and the menu did not open on the current section.

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | `projects/ui-kit-v2/src/lib/components/page-header/rail/rt-page-phone-menu.component.ts:RtPagePhoneMenuComponent` — a computed id of the first section with a panel whose id stands in `activeIds`, compared as a string; the opened section is a linked signal of that id, so a new `Set` with the same current section keeps what the person opened, and a new current section opens it; «Назад» and a press on a section set it as before; inputs and outputs stay, вызовы не меняются; `projects/ui-kit-v2/src/lib/components/page-header/rail/rt-page-phone-menu.component.html` — each group is a node `rtElem="group"` holding the title and its rows; the title draws the group icon `rtElem="group-icon"` size `sm` and the label `rtElem="group-label"`; `projects/ui-kit-v2/src/lib/components/page-header/rail/rt-page-phone-menu.component.scss` — `__group` a column with the row gap, groups apart by `--rt-nav-panel-group-gap`, `__group-title` the look of the frame: `--rt-color-text-primary`, `--rt-text-md`, `--rt-font-weight-semibold`, gap `--rt-space-2`, padding `--rt-space-1` `--rt-space-2`; `__group-label` truncates; `projects/ui-kit-v2/src/lib/components/page-header/rail/rt-page-rail.component.html` — the panel group title draws the group icon and the label the same way; `projects/ui-kit-v2/src/lib/components/page-header/rail/rt-page-rail.component.scss` — `__group-title` the same look; the shared `--rt-nav-panel-group-*` properties stay, so the horizontal header and the profile menu keep theirs |
| Dependencies | the menu and the rail import nothing new: `RtIconComponent` and the view model are imported already; the specs, the stories and the story data import nothing new |
| Coupling | `projects/ui-kit-v2/src/lib/components/page-header/rail/rt-page-phone-menu.component.ts` outgoing 4 → 4; `projects/ui-kit-v2/src/lib/components/page-header/rail/rt-page-phone-menu.component.spec.ts` outgoing 3 → 3; `projects/ui-kit-v2/src/lib/components/page-header/rail/rt-page-rail.component.spec.ts` outgoing 4 → 4; `projects/ui-kit-v2/src/lib/components/page-header/stories/page-header-vertical.stories.ts` outgoing 3 → 3; `projects/ui-kit-v2/src/lib/components/page-header/stories/component/test-page-header-vertical.data.ts` outgoing 3 → 3; cycles none; imports past the entry none |
| Patterns | no pattern: an opened section that starts from the current one is one linked signal over one computed id, and the icon and the group are nodes of the templates; the title look stands in two style sheets that share no class, the two places only look alike |
| Terms | none new: «раздел с панелью», «группа», «название группы», «Назад» stand in the spec of the vertical header |
| Input | from the header: `activeIds` naming a section with a panel — the menu opens on it, its current link marked; naming only a section without a panel, or nothing — the list of sections; two sections with a panel named — the first in order; a new `Set` with the same current section after «Назад» — the list stays; a new current section while the menu is open — it opens; a group with an icon and a label — both, with a label and no icon — the label alone, with no label — no title, as before; the same three group forms in the panel of the rail. new: SC-UKV-2255…SC-UKV-2257; `projects/ui-kit-v2/src/lib/components/page-header/rail/rt-page-phone-menu.component.spec.ts`, `projects/ui-kit-v2/src/lib/components/page-header/rail/rt-page-rail.component.spec.ts` |
| Bounds | inputs and outputs of `rt-page-phone-menu` and `rt-page-rail` stay; focus on opening stays on the first row of the column, which is «Назад» in an opened section; the rows of items and of sections keep their look; the horizontal header, its mobile menu and the profile menu are not edited; the icon shows only where the application gives the group an icon |
| Priority | simplicity: the kit opens the current section itself, the application sets nothing |
| Budget | `projects/ui-kit-v2/src/lib/components/page-header/rail/rt-page-phone-menu.component.ts` up to 100 lines; `projects/ui-kit-v2/src/lib/components/page-header/rail/rt-page-phone-menu.component.html` plus 10; `projects/ui-kit-v2/src/lib/components/page-header/rail/rt-page-phone-menu.component.scss` up to 160 lines; `projects/ui-kit-v2/src/lib/components/page-header/rail/rt-page-rail.component.html` plus 6; `projects/ui-kit-v2/src/lib/components/page-header/rail/rt-page-rail.component.scss` up to 305 lines; new code files: 0; new dependencies: 0 |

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
| Code (правится) | `projects/ui-kit-v2/src/lib/components/page-header/rail/rt-page-rail.component.html` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/page-header/rail/rt-page-rail.component.scss` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/page-header/rail/rt-page-rail.component.spec.ts` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/page-header/stories/page-header-vertical.stories.ts` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/page-header/stories/component/test-page-header-vertical.data.ts` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/page-header/CONTEXT.md` |
| Snapshots (правится) | `projects/ui-kit-v2/.storybook/__snapshots__/molecules-navigation-pageheadervertical--phone-menu.png` |
| Snapshots (правится) | `projects/ui-kit-v2/.storybook/__snapshots__/molecules-navigation-pageheadervertical--phone-menu--w768.png` |
| Snapshots (правится) | `projects/ui-kit-v2/.storybook/__snapshots__/molecules-navigation-pageheadervertical--phone-menu-disabled.png` |
| Snapshots (правится) | `projects/ui-kit-v2/.storybook/__snapshots__/molecules-navigation-pageheadervertical--phone-menu-disabled--w768.png` |
| Snapshots (правится) | `projects/ui-kit-v2/.storybook/__snapshots__/molecules-navigation-pageheadervertical--phone-menu-nested.png` |
| Snapshots (правится) | `projects/ui-kit-v2/.storybook/__snapshots__/molecules-navigation-pageheadervertical--phone-menu-nested--w768.png` |
| Snapshots (правится) | `projects/ui-kit-v2/.storybook/__snapshots__/molecules-navigation-pageheadervertical--panel-open.png` |
| Snapshots (правится) | `projects/ui-kit-v2/.storybook/__snapshots__/molecules-navigation-pageheadervertical--panel-open--w768.png` |
| Snapshots (правится) | `projects/ui-kit-v2/.storybook/__snapshots__/molecules-navigation-pageheadervertical--tabs-panel-open.png` |
| Snapshots (правится) | `projects/ui-kit-v2/.storybook/__snapshots__/molecules-navigation-pageheadervertical--tabs-panel-open--w768.png` |
| Plans (правится) | `docs/plans/phone-review-fixes-findings.md` |
| Approvals (правится) | `docs/tasks/RT-4100-phone-menu-groups/approvals.md` |
| Progress (правится) | `docs/tasks/RT-4100-phone-menu-groups/progress.md` |
| Rules | `.claude/skills/kit-approval/`, `.claude/skills/rt-tools-storybook/` |

## What counts as done

- In the phone menu and in the section panel of the rail a group title carries the group icon and the
  label in the primary colour, 16 semibold, as the approved frames draw it; the phone menu groups stand
  apart by 32.
- The burger opens the items of the section that holds the current page, and «Назад» stays on the
  sections while the current section is the same; with the current page outside every section with
  items it opens the list of sections.
- The Figma frames and the showcase are approved by the owner, the match is measured.

## Stages

### 1. The mockup

- **Steps:**
    1. Draw the opened section of the phone menu at the width 375 with two groups whose titles carry the icon, with the numbers of the group title and the group gap of the mobile menu, in the Figma file of the second kit, measure it and record the owner's approval with the frame link in the approvals of the task
       Check: `grep -cE "^- \*\*Макет:\*\* «.+» — https://www.figma.com/" docs/tasks/RT-4100-phone-menu-groups/approvals.md` → = 1
- **Readiness sign:** the approvals of the task hold the mockup line.
- **Verified by:** `grep -cE "^- \*\*Макет:\*\*" docs/tasks/RT-4100-phone-menu-groups/approvals.md` — 1.

### 2. The menu and the panel

- **Steps:**
    1. Write the specs SC-UKV-2255 and SC-UKV-2256: a group title draws the group icon and the label, a group without an icon draws the label alone, each group is its own node; the menu opens on the first current section with a panel and marks its current link, «Назад» is the first row of an opened section and returns to the sections, a new `Set` with the same current section after «Назад» keeps the sections, a new current section opens it, two current sections with a panel open the first, a current section without a panel and no current section open the sections
       Check: `grep -cE "SC-UKV-225[56]" projects/ui-kit-v2/src/lib/components/page-header/rail/rt-page-phone-menu.component.spec.ts` → >= 11
    2. Let `RtPagePhoneMenuComponent` start the opened section from the id of the current section with a panel, wrap each group in its node and draw the group icon in the title with the look of the frame
       Check: `set -o pipefail; pnpm exec nx test @rt-tools/ui-kit-v2 --testFile=src/lib/components/page-header/rail/rt-page-phone-menu.component.spec.ts --maxWorkers=2 --skip-nx-cache --output-style=static 2>&1 | grep -o '[0-9]* passed' | tail -1 | grep -o '[0-9]*'` → >= 16
    3. Write the specs SC-UKV-2257: a group title of the panel of the rail draws the group icon and the label, a group without an icon draws the label alone
       Check: `grep -c "SC-UKV-2257" projects/ui-kit-v2/src/lib/components/page-header/rail/rt-page-rail.component.spec.ts` → >= 2
    4. Let the panel of the rail draw the group icon in the title with the look of the frame
       Check: `set -o pipefail; pnpm exec nx test @rt-tools/ui-kit-v2 --testFile=src/lib/components/page-header/rail/rt-page-rail.component.spec.ts --maxWorkers=2 --skip-nx-cache --output-style=static 2>&1 | grep -o '[0-9]* passed' | tail -1 | grep -o '[0-9]*'` → >= 14
- **Readiness sign:** both specs are green with SC-UKV-2255…SC-UKV-2257.
- **Verified by:** the test commands of steps 2.2 and 2.4 — 16 and 14 or more passed.

### 3. The texts, the showcase and the live check

- **Steps:**
    1. Write SC-UKV-2255…SC-UKV-2257 and the rules into the spec of the vertical header, bind them in its implementation table and say in `CONTEXT.md` of the header that the phone menu opens on the current section with focus on «Назад» and the group titles of the vertical menu carry the icon
       Check: `set -o pipefail; cat docs/specs/ui-kit-v2/page-header-vertical/scenarios.md docs/specs/ui-kit-v2/page-header-vertical/implementation.md | grep -cE "SC-UKV-225[5-7]"` → >= 6
    2. Give «Брони» of the story data a second group with new exact routes, every group of «Брони» and «Финансы» an icon, let `PhoneMenu` and `PhoneMenuDisabled` reach the sections through «Назад» and `PhoneMenuNested` show the section the current page opens, with no play pressing the row «Брони»
       Check: `grep -q 'phone-menu-row"\]\[data-id="bookings"' projects/ui-kit-v2/src/lib/components/page-header/stories/page-header-vertical.stories.ts` → exit 1
    3. Measure `PhoneMenuNested` at the width 375 and `PanelOpen` against the frames, retake the ten snapshots of the phone menu and the panel, show the stories to the owner and record the match and the showcase approval
       Check: `grep -cE "^- \*\*(Совпадение|Витрина):\*\*" docs/tasks/RT-4100-phone-menu-groups/approvals.md` → = 2
    4. Record the burger of `PhoneMenuNested` in Safari on the iPhone simulator and write a line «кадры меню: …» naming the opened section «Брони», the file of the recording and its times into the progress
       Check: `grep -cE "кадры меню: .*Брони.*[0-9]" docs/tasks/RT-4100-phone-menu-groups/progress.md` → >= 1
- **Readiness sign:** the spec, the stories, the approvals and the recording stand.
- **Verified by:** `node tools/check-specs.mjs` — exit 0.

## What this work does not do

- The horizontal header, its mobile menu and the profile menu: the owner named the vertical menu
  («сейчас речь про вертиальное меню»).
- An input to switch the opening on the current section off: the owner chose the kit to do it itself.
- The icons of the application's groups: the application gives each group an `icon` for the kit to draw
  it; the PR names this in its remaining step.
