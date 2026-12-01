# Ход

## Где стоим

- **State:** `этап-идёт`
- **Stage:** 1 of 1 — Клавиатуры наборов Apple и Android в шторках
- **Done:** разбор, план, одобрение плана «Одобряю план (Рекомендую)»
- **Next step:** варианты Android из Material 3; iOS — после лицензии Apple в Figma, её принимает владелец
- **PR:** not open yet

## Steps

- [>] 1.1 Общий компонент `Keyboard`: варианты Platform × Type из наборов iOS and iPadOS 26 и Material 3, ширина 375, у цифровой строка «вставить из сообщения»
- [ ] 1.2 Кадры Select с поиском берут буквенный вариант, два новых кадра шторки с полем кода — цифровой

## Decisions along the way

- **Ветка эпика снова догнала главную ветку слиянием** — сторож не дал взять ветку задачи: главная ушла на 51 коммит; слияние прошло без конфликтов. Affected stage of the plan: 1.
- **Разбор правил по RT-3811 положен рядом с планом эпика** — `docs/plans/sheet-actions-layout-rules-review-3811.md`, пять предложений ждут слова владельца. Лежит в этой ветке, потому что PR RT-3811 уже открыт. Affected stage of the plan: 1.

- **Варианты Android собраны, iOS ждёт лицензии Apple** — набор Keyboard (8760:597) получил свойство Type: `Platform=Android, Type=Letters` — экземпляр Material 3 «Base keyboard», `Platform=Android, Type=Numbers` — «Numeric only», оба ужаты 412 → 375 (высота 308); у цифровой строка подсказок закрыта полосой с чипом «Из сообщения: 482 913» (Roboto 14), как Gboard показывает код из сообщения. Буквенная Material 3 — английская раскладка: русской в наборе нет. Вариант iOS пока прежний, нарисованный: набор iOS and iPadOS 26 отвечает «Not permitted to upsert from library» до лицензии. Affected stage of the plan: 1.

## Sessions

### 2026-12-01

- Задача взята, ветка от `RT-3746-sheet-actions-layout` после слияния главной ветки, разбор и план записаны.
