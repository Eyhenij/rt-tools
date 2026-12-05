# Progress

## Where we stand

Rewritten by every session, not appended to.

- **State:** `задача-взята`
- **Stage:** 0 of 2 — план читают роли
- **Done:** разбор и план; первое чтение — блокеры, план переписан; второе чтение — ok у трёх ролей
- **Next step:** окно одобрения плана, затем первый этап
- **PR:** ещё не открыт

## Steps

The steps of the plan, all of them, with a mark each. Rewritten by every turn that moves the work.

- `[x]` done · `[>]` going on right now · `[ ]` not begun

Exactly one step carries `[>]`. The numbers and the names are copied from the plan and not
reworded: a check matches the two lists, and the turn exit guard counts what is not done yet.

- [>] 1.1 Признак вызова видит env с переменной
- [ ] 1.2 Строка таблицы решений
- [ ] 1.3 Отказ сложенной подписи
- [ ] 1.4 Проход готовой формы
- [ ] 2.1 Сценарии спек
- [ ] 2.2 Журнал пакета
- [ ] 2.3 Раскладка в дерево

## Decisions along the way

- **Второе чтение плана 05.12 — ok у трёх ролей; замечания без блокеров берутся в работу так.** Тела
  heredoc отрезаются готовым `rt_no_heredocs` из `script-files.sh`, который гард доставки уже подключил, без
  своего подключения: связи хука подписи остаются 2 → 2 (qa 1). Пример формы в `-m` за `;` или `(` даёт редкий
  ложный отказ — цена принята (qa 2). `env -u X $C git commit` признак не узнаёт, как и прежде `env -u X git
  push`: ключ с отдельным доводом (qa 3). Мера считается по вызовам инструмента Bash с `--reset-author` или
  `filter-branch` в `tool_input.command`, а не по тексту журнала: текст отказа подписи сам несёт эти слова
  (goal-critic З1, product-strategist 1, qa 4). Новый отказ — сценарии спеки, правила спеки без изменений
  (qa 5).

<!-- «Цена» and «Отменено» are written before the set: `npm run task:archive` refuses without them. -->

## Sessions

### 2026-12-05

- разбор и план после слияния RT-3936; первое чтение — блокеры у трёх ролей: признак вызова `RT_CMD_BOUND` не
  видит `env $C git …`, поэтому отказ у места, где хук узнаёт коммит, не сработал бы; ход `commit` в таблице
  решений краснит её набор. План переписан до окна: правка признака в `hook-input.sh`, ход `run_command`,
  форма `export $C`, отказ на фикстуре с чистым вкладом
