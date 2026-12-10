# Progress

## Where we stand

Rewritten by every session, not appended to.

- **State:** `задача-взята`
- **Stage:** 0 of 4 — the plan is read by the roles
- **Done:** the grill (three answers of the owner), the plan committed
- **Next step:** the roles' reading, plan-red, the approval window
- **PR:** not open yet

## Steps

The steps of the plan, all of them, with a mark each. Rewritten by every turn that moves the work.

- `[x]` done · `[>]` going on right now · `[ ]` not begun

- [>] 1.1 Draw the phone sheet of the date field at the width 375 in the Figma file of the second kit, measure it and record the owner's approval with the frame link in the approvals of the task
- [ ] 2.1 Write the specs SC-UKV-2246: on a phone a press on the field opens the sheet and the field is read-only with no keyboard mode, the icon and the cross work as before; wider than a phone the field takes typing
- [ ] 2.2 Let `RtDatePickerComponent` make the field read-only on a phone and open the sheet on a press of the field
- [ ] 3.1 Write the specs SC-UKV-2247 and SC-UKV-2248: «Сегодня» after paging shows the current month with no chosen day and with today chosen; in the sheet «Сегодня» takes the outlined look
- [ ] 3.2 Let `pickToday` set the shown month to the month of today, give «Сегодня» the outlined look across the width in the sheet and make the days of the sheet square across the width, matching the frame
- [ ] 4.1 Write SC-UKV-2246…SC-UKV-2248 and the rules into the spec of the date panel
- [ ] 4.2 Measure the stories «Molecules/Forms/DateSheet» at the width 375 against the frame, show them to the owner and record the match and the showcase approval
- [ ] 4.3 Record a tap on the field and «Сегодня» after paging in Safari on the iPhone simulator and write a line «кадры касания: …» with the times into the progress

## Decisions along the way

- **Файл добавлен:** `docs/specs/ui-kit-v2/snapshots/scenarios.md` — слияние главной в ветку эпика
  принесло два сценария с номерами SC-UKV-2240 и SC-UKV-2241, которые эпик взял раньше (RT-4097);
  сценарии главной перенумерованы в SC-UKV-2244 и SC-UKV-2245. Ремонт слияния идёт в ветку задачи по
  правилу эпика. Affected stage of the plan: нет.
- **Файл добавлен:** `tools/tests/affected-stories.test.sh` — заголовки проверок того же сценария
  перенумерованы в SC-UKV-2244. Affected stage of the plan: нет.
- **Файл добавлен:** `tools/tests/suite-env.test.sh` — заголовки проверок перенумерованы в SC-UKV-2245.
  Affected stage of the plan: нет.
- **Файл добавлен:** `docs/plans/review-findings-to-checks.md` — две строки таблицы того же плана
  называют перенумерованные сценарии. Affected stage of the plan: нет.

## Sessions

### 2026-12-10

- Слияние главной в ветку эпика (196 коммитов, конфликты `assignments.md` и порога веса кита), ветка
  задачи от его вершины, ремонт номеров сценариев.
- Разбор: три ответа владельца; план записан, читают роли.
