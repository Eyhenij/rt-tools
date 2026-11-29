# План

**Task:** RT-3752 · **Branch:** RT-3752-closed-sheet-states
**Spec:** `docs/specs/ui-kit-v2/sheet-stack/spec.md`

## Точки

- **A:** закрытая шторка внутри открытой получает вид открытой: панель стоит на месте (`translateY(0)`), подложка
  видна (`opacity: 1`). В окне 375×812 панель такой шторки высотой 421 px накрывает низ окна.
- **Эта задача доводит до:** на телефоне в панели с полями даты видна только сама панель — после открытия, после выбора
  дня и после шеврона «назад». В витрине и в `main` это так после слияния, в приложении — после выпуска, который
  запускает владелец.
- **Признак:** тест SC-UKV-1942 красный на прежних стилях и зелёный на новых; в витрине в окне 375×812 в настоящем потоке
  с двумя полями даты у каждой закрытой шторки верх панели не выше низа окна, прозрачность подложки 0, выбранный день
  стоит в поле.
- **Веха G эпика:** нет: задача вне эпика.
- **Метрика:** нет: чинится закрытая шторка поля, видимая внутри открытой шторки.

## Решение

| Часть       | Что выбрано |
| ----------- | ----------- |
| Модули      | `projects/ui-kit-v2/src/lib/components/bottom-sheet/rt-bottom-sheet.component.scss:--open` — правила состояния достают только свои подложку и панель; тем же приёмом правится `projects/ui-kit-v2/src/lib/components/bottom-sheet/rt-bottom-sheet.component.scss:--keyboard`, там видимого дефекта нет и правка предупреждающая |
| Зависимости | новых импортов нет; тест сам собирает стили шторки через `sass`, снимает обёртку `@layer`, которую jsdom не обходит, и вставляет их в документ |
| Зацепление  | кода нет: правятся лист стилей и спека |
| Паттерны    | паттерна нет: три селектора меняют потомка на прямого потомка |
| Термины     | новых слов нет: второй экран и стопка шторок названы в спеке |
| Данные      | разметка приложения: закрытая шторка внутри открытой до первого открытия; она же после открытия вторым экраном и закрытия; открытая вторым экраном; шторка над клавиатурой. SC-UKV-1942, `projects/ui-kit-v2/src/lib/components/bottom-sheet/rt-bottom-sheet-stack.spec.ts` |
| Границы     | классы, входы, выходы и свойства `--rt-bottom-sheet-*` не меняются; вид одной шторки и второго экрана прежний; вес селекторов прежний |
| Приоритет   | надёжность важнее краткости: каждое правило состояния достаёт только свой узел |
| Бюджет      | `projects/ui-kit-v2/src/lib/components/bottom-sheet/rt-bottom-sheet.component.scss` плюс 6; `projects/ui-kit-v2/src/lib/components/bottom-sheet/rt-bottom-sheet-stack.spec.ts` до 260; новых файлов кода: 0; новых зависимостей: 0 |

## След задачи

| Что                             | Где                                                                                         |
| ------------------------------- | ------------------------------------------------------------------------------------------- |
| Спек второго экрана (правится)  | `docs/specs/ui-kit-v2/sheet-stack/spec.md`                                                   |
| Сценарии (правится)             | `docs/specs/ui-kit-v2/sheet-stack/scenarios.md`                                              |
| Привязки (правится)             | `docs/specs/ui-kit-v2/sheet-stack/implementation.md`                                         |
| Законы                          | `docs/constitution/frontend-application.md`, `docs/constitution/verifiability.md`            |
| Правила                         | `.claude/skills/rt-tools-styling/`, `.claude/skills/testing/`                                |
| Стили шторки (правится)         | `projects/ui-kit-v2/src/lib/components/bottom-sheet/rt-bottom-sheet.component.scss`          |
| Тест стопки (правится)          | `projects/ui-kit-v2/src/lib/components/bottom-sheet/rt-bottom-sheet-stack.spec.ts`           |
| Описание шторки (правится)      | `projects/ui-kit-v2/src/lib/components/bottom-sheet/CONTEXT.md`                              |
| Назначение копии (правится)     | `.claude/rt-kit/assignments.md`                                                              |

## Кит и согласие владельца

Проверка согласий считает один файл кита: `projects/ui-kit-v2/src/lib/components/bottom-sheet/rt-bottom-sheet.component.scss`.
Его одобренный вид не меняется: одна шторка и второй экран выглядят как прежде, пропадает только сломанное состояние.
Макет и новый кадр витрины не нужны, в записи согласий встаёт строка «Без вида» со словами владельца об этом плане.

## Сквозные наборы

Ни один экран приложений репозитория не ставит шторку внутри шторки, и пройти это поведение сквозным набором нечем.
Коммит с правкой стилей несёт строку `E2E-skip:` с этой причиной. Поведение держат тест SC-UKV-1942 и живая проверка
витрины.

## Живая проверка потока

Истории с полем даты внутри шторки в витрине нет. На время проверки в панель истории асайда-шторки
`organisms-aside-asidesheet--app-aside` ставятся два поля `rt-date-picker`. Эта правка не коммитится и после замеров
убирается. Окно 375×812 с касанием: открыть панель, открыть поле, выбрать день, открыть второе поле, нажать «назад».
На каждом шаге записываются верх панели и прозрачность подложки закрытых шторок, до правки и после неё. Заодно
смотрится, не видна ли у нижнего края тень закрытых панелей: если видна, об этом говорится в отчёте, объём не растёт.

## Что считается готовым

- Закрытая шторка внутри открытой не видна до первого открытия и после закрытия.
- Открытая шторка и второй экран выглядят как прежде.
- Ни одно правило состояния шторки не достаёт потомка вложенной шторки.
- Настоящий поток «открыть, выбрать, вернуться» пройден в витрине в окне 375×812, числа записаны.
- Проверки кита зелёные, PR в `main` открыт черновиком; выпуска и публикации нет.

## Этапы

### 1. Договорённость и красный тест

- **Steps:**
    1. Правило и сценарий SC-UKV-1942 записаны в описании второго экрана
       Check: `grep -c 'SC-UKV-1942' docs/specs/ui-kit-v2/sheet-stack/scenarios.md` → >= 1
    2. Тест закрытой шторки внутри открытой краснеет на прежних стилях
       Check: `grep -q 'SC-UKV-1942' projects/ui-kit-v2/src/lib/components/bottom-sheet/rt-bottom-sheet-stack.spec.ts || exit 2; pnpm exec nx test @rt-tools/ui-kit-v2 --testFile=projects/ui-kit-v2/src/lib/components/bottom-sheet/rt-bottom-sheet-stack.spec.ts --output-style=static > "${TMPDIR:-/tmp}/rt-3752-red.log" 2>&1; grep -q '● .*SC-UKV-1942' "${TMPDIR:-/tmp}/rt-3752-red.log"` → exit 0
    3. Настоящий поток с двумя полями даты измерен в витрине на прежних стилях
       Check: `grep -c '^- \*\*До правки:\*\*' docs/tasks/RT-3752-closed-sheet-states/progress.md` → >= 1
- **Readiness sign:** тест падает на панели и подложке закрытой шторки, оба симптома видны числами.
- **Verified by:** `grep -c '^- \*\*До правки:\*\*' docs/tasks/RT-3752-closed-sheet-states/progress.md` → не меньше 1.

### 2. Правила состояния берут свой узел

- **Steps:**
    1. Селекторы открытой шторки и шторки над клавиатурой берут прямого потомка, тест зелёный
       Check: `grep -q 'SC-UKV-1942' projects/ui-kit-v2/src/lib/components/bottom-sheet/rt-bottom-sheet-stack.spec.ts && pnpm exec nx test @rt-tools/ui-kit-v2 --testFile=projects/ui-kit-v2/src/lib/components/bottom-sheet/rt-bottom-sheet-stack.spec.ts` → exit 0
    2. Тот же поток измерен в витрине на новых стилях, временная правка истории убрана
       Check: `grep -q '^- \*\*Живая проверка:\*\*' docs/tasks/RT-3752-closed-sheet-states/progress.md && git diff --quiet origin/main -- projects/ui-kit-v2/src/lib/components/aside` → exit 0
    3. Описание шторки и привязка рядом с договорённостью называют правило
       Check: `grep -q 'SC-UKV-1942' projects/ui-kit-v2/src/lib/components/bottom-sheet/CONTEXT.md && node tools/check-specs.mjs` → exit 0
    4. Проверки кита проходят
       Check: `grep -q 'SC-UKV-1942' projects/ui-kit-v2/src/lib/components/bottom-sheet/rt-bottom-sheet-stack.spec.ts && pnpm exec nx run-many -t lint typecheck test build verify -p @rt-tools/ui-kit-v2 && pnpm run -s lint:styles && pnpm run -s check:ngdoctor && pnpm run -s check:unused && pnpm run -s check:kit-weight` → exit 0
- **Readiness sign:** тест SC-UKV-1942 зелёный, в живом потоке закрытые шторки не видны, проверки кита зелёные.
- **Verified by:** `node tools/check-specs.mjs` — расхождений нет.

## Чего эта работа не делает

- Не выпускает и не публикует пакет: выпуск идёт отдельно после слияния.
- Не добавляет в витрину историю с полем даты внутри асайда и не снимает новых эталонов.
- Не меняет расположение действий шторки: это эпик RT-3746.
