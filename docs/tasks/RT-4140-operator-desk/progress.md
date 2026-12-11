# Progress

## Where we stand

- **State:** `этапы-кончились`
- **Stage:** 3 of 3 — Описание
- **Done:** все 10 шагов плана пройдены (1.1–1.4, 2.1–2.3, 3.1–3.3), витрина сверена с Figma (86 из 86 чисел) и одобрена владельцем
- **Next step:** круг ревью (`qa-engineer`, `goal-critic`, `product-strategist`), набор проверок перед пушем, разбор папки и PR в `main`
- **PR:** not open yet

## Steps

- [x] 1.1 Рабочий стол: вход `narrowView` ставит в середину разговор или сведения
- [x] 1.2 Карточка человека: метка в строке и плашка над строками
- [x] 1.3 Состояние ответа названо словом, спрятанная кнопка-значок не занимает места
- [x] 1.4 Страница входа больше не обходит обе неисправности, сквозные тесты чата их проверяют
- [x] 2.1 Истории рабочего стола: 1440, а на 768 и 375 с разговором и со сведениями
- [x] 2.2 Истории карточки человека: четыре вида
- [x] 2.3 Числа витрины совпали с кадрами, показ владельцу
- [x] 3.1 Правила и сценарии описаны, привязки стоят
- [x] 3.2 Страницы обзора называют новые входы
- [x] 3.3 Список трёх частей и находки обзора дополнены

## Decisions along the way

- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/workspace-details/stories/component/test-workspace-details-person.component.ts` — обёртка историй карточки человека по правилу `rt-tools-storybook`
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/workspace-details/stories/component/test-workspace-details-person.component.html` — шаблон обёртки историй карточки человека
- **Превышение следа `projects/ui-kit-v2/src/lib/components/workspace-details/stories/component/test-workspace-details-person.component.ts`:** обёртка историй карточки человека добавлена по правилу `rt-tools-storybook`, в пакет не уходит
- **Превышение бюджета `new code files`:** 5 вместо 1 — четыре файла витрины (две истории и две обёртки) учтены счётчиком кода наравне с `rt-workspace-threshold.logic.ts`, в пакет уходит один новый файл кода
- **Отказ от повторной правки `docs/specs/ui-kit-v2/workspace-breakpoint/spec.md`, `docs/specs/ui-kit-v2/chat-undelivered/spec.md`, `docs/specs/ui-kit-v2/icon-button-host/spec.md`:** все три файла спеки уже обновлены в коммите плана `c655e15e3`, повторная правка не требуется
- **Файл добавлен:** `tools/kit-weight-threshold.json` — обновлён порог веса кита (+51 байт правила `rt-icon-button[hidden]`)
- **Файл добавлен:** `projects/ui-kit-v2/src/rich-editor/lib/components/chat/stories/component/test-operator-desk.component.spec.ts` — дымовой тест обёртки историй для `check:ngdoctor`
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/workspace-details/stories/component/test-workspace-details-person.component.spec.ts` — дымовой тест обёртки историй для `check:ngdoctor`

## Sessions

### 2026-12-11

- Ветка взята от RT-4139: её правки страницы входа ещё не в главной.
- Записана отметка одобрения плана (`plan-red`, fingerprint `cee1ef9bae2e`), пройдены шаги 1.1–1.4, 2.1–2.2, 3.1–3.3.
- Живая проверка в Chrome (`http://localhost:6007`) и сверка с Figma (`9157:870`, `9157:1053`, `7281:2656`): `node tools/kit-match.mjs numbers` → 86 из 86 чисел. Ждёт слова владельца по витрине (шаг 2.3).
- Список тредов в Operator Desk переключён на новый вид мессенджера (`messenger`, вкладки, значки каналов); владелец одобрил витрину («Одобряю витрину RT-4140»), записано в `approvals.md`.
- 1-й круг ревью (полный путь: `qa-engineer`, `goal-critic`, `product-strategist`): серьёзных находок 0; единственное замечание `qa-engineer` (medium — файлы обёртки `test-workspace-details-person.component.{ts,html}` вне таблицы «След задачи») списано, т.к. оба файла оформлены строками `Файл добавлен` и `Превышение следа` в этом файле, `node tools/plan-drift.mjs` — код 0. Второй круг не требуется (`review-path --round-two --serious 0`).
- Повторное чтение диффа `qa-engineer` после коммитов с дымовыми тестами и снятием архива: `PLAN-DIFF … match`, две находки low. Порог `singleColumnBreakpoint` выше 1080 даёт вид середины шире 1080 — списано: `workspace/CONTEXT.md` уже запрещает порог выше 1080. При `narrowView` вызов `openAside()` ничего не показывает — исправлено в `workspace/CONTEXT.md` и `workspace/Overview.mdx`: кнопка сведений в этом виде меняет `narrowView`. Чтение исправления дало ещё одну находку low: список «Края» в `workspace/CONTEXT.md` не знал вида `narrowView` — исправлено там же.
