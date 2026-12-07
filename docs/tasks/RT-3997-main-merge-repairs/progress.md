# Progress

## Where we stand

Rewritten by every session, not appended to.

- **State:** `задача-взята`
- **Stage:** 0 of 2 — план на втором чтении ролями
- **Done:** разбор и план записаны (1643d813e, 1f36aa40d); первое чтение: QA ok, стратег ok, `goal-critic`
  blockers 1; находки всех трёх внесены коммитом 5277217a1
- **Next step:** `plan-claims` на HEAD; разница 1f36aa40d..5277217a1 — трём ролям на голое чтение; затем
  `plan-red` с `RT_FLOW_TRANSCRIPT`, окно копией вывода `plan-window`, `plan-red` ещё раз — отметка
- **PR:** not open yet

## Steps

- `[x]` done · `[>]` going on right now · `[ ]` not begun

- [>] 1.1 Сценарии RT-3960 в спеке и в наборе — SC-AK-2400…2405
- [ ] 1.2 Номера выданы один раз
- [ ] 2.1 Ветка эпика судит влитую задачу по последней версии её плана
- [ ] 2.2 Копия совпадает с пакетом, спека plan-drift называет правило

## Decisions along the way

## Sessions

### 2026-12-06

- Слияние `origin/main` (06f4af67e) в ветку эпика RT-3991 — коммит eb2936ab8, не отправлен. Набор перед
  отправкой красный: `check-specs` (SC-AK-2340…2345 у RT-3960 и RT-3965) и `plan-drift-call --push` (план
  RT-3960 читается в первой версии). Ветка задачи взята от слияния.
- В план эпика внесены: RT-3960 влита, RT-3995 и RT-3997 в составе, слово владельца о вехе G; разбор правил по
  RT-3960 — в `docs/plans/plan-approval-once-findings.md`.
- 07.12 работа поставлена на паузу по слову владельца.
