# Progress

## Where we stand

- **State:** `этап-идёт`
- **Stage:** 2 of 2 — недостающие тесты и тексты
- **Done:** стадия 1, тесты избранного и строки подменю
- **Next step:** второй круг по риску, набор перед отправкой
- **PR:** not open yet

## Steps

- [x] 1.1 Запретить линтером поиск по классу в тестах пяти каталогов, проверить правило сценарием, перевести `icon-button` и `inline-edit`
- [x] 1.2 Перевести тесты `select`, кроме шторки
- [x] 1.3 Перевести тесты `side-menu`
- [x] 1.4 Перевести тесты `dynamic-selector`, кроме шторки
- [x] 1.5 Перевести тесты двух шторок
- [x] 2.1 Написать тесты избранного меню SC-UKV-2095, SC-UKV-2096, SC-UKV-2097, SC-UKV-2100, SC-UKV-2101
- [x] 2.2 Написать тесты строки подменю SC-UKV-2098, SC-UKV-2099, SC-UKV-2102
- [x] 2.3 Записать сценарии в спеку меню, строку в журнал кита и вес в порог

## Decisions along the way

- **Рабочее дерево — эта копия, ветка от ветки эпика `RT-2863-ui-kit-v2-foundations`.** Affected stage of the plan: 1.
- **Отказ от четвёртого файла кода: тест из `projects/ui-kit-v2/src/lib/components/select/rt-select.component.spec.ts` не отделён.** Файл остался на 499 строках, делить нечего. Affected stage of the plan: 1.
- **Отказ от номеров сценариев в `tools/tests/spec-selectors-lint.test.sh`: SC-UKV-2095…2102 держат тесты меню.** Сценарий проверяет правило линтера, у него нет номера меню; движок приписал номера всей строки таблицы. Affected stage of the plan: 1.
- **Две прежние проверки не ловили ничего и теперь ловят.** SC-UKV-532 «свой шаблон не перебивает значок» искал узел с `data-icon="settings"`, а в данных имя `cog`: теперь сверяется весь список своих значков. SC-UKV-1794 искал галочку у невыбранной карточки: теперь у выбранной. Affected stage of the plan: 1.

- **Цена:** 19 новых `qa-dataid` в разметке и 261 байт стартового набора; правило линтера держит пять каталогов, остальные тесты кита ищут по классу по-прежнему. Affected stage of the plan: 1.
- **Отменено:** четвёртый файл кода и слова плана о ширине слоя через потомка `OverlayContainer`: ширина проверяется у всех узлов от слоя до панели. Affected stage of the plan: 1.

## Замеры

- Прежние тесты пяти каталогов: 451 из 451 в 42 файлах. Строк с `it(` 423 и вызовов `it` 430 на базе и на ветке, `expect` 995 → 1003. Новых тестов 16, все зелёные.
- Витрина, `node tools/visual-gate.mjs ui-kit-v2 --affected origin/RT-2863-ui-kit-v2-foundations`: 214 файлов историй, 946 тестов, 1021 кадр — все совпали с эталонами.
- Вес стартового набора 206660 → 206921 байт (`select` +225, `icon-button` +36), gzip 52365 → 52392: только атрибуты.
- Поисков по классу: 0 вместо 107 и трёх через `classList`.
- Поломки рабочего кода, каждая уронила свой сценарий (20 из 20): 2095 — пишет и в поиске, не пишет, пишет наоборот, другой ключ; 2096 — число всегда; 2097 — показ в поиске при выключенном; 2098 — нет фокуса, нет предыдущей, не снимает; 2099 — нажатие всплывает, нет отмены умолчания; 2100 — не держит, не отпускает, не отпускает при уничтожении, нет закрытия за панелью, закрывает и внутри; 2101 — бросок вне блока пишет, край не останавливает, стрелка не двигает; 2102 — ошибка глотается.

## Первый круг ревью

Читали `qa-engineer`, `goal-critic`, `product-strategist`. Блокирующих 0, серьёзных 4, мелких 8; взяты все, кроме двух.

- Серьёзные: подсветка проверяется у всего набора строк, а не у одной; у лупы поиска проверяется сторона; бросок избранного идёт через место и отличает направление; линтер ловит класс после тега внутри селектора, имя класса из подстановки, отбор через `query`, `classes` и атрибут `class`, а проверку вида у отбираемого пропускает.
- Мелкие: крестиков нет ни одного, значок и имя звезды, пункт без звезды, отмена умолчания у «убрать», события ручки, положительная пара у шторки, имя значка вместо голого `rt-icon`, порядок в плашке без `firstElementChild`, ширина слоя по всем предкам шторки.
- Сценарий линтера: 237 строк вместо 127. Поломки рецензентов: 13 из 13 красные.
- Не взято: предел правила линтера — селектор из переменной и вынесенный предикат, по тексту они не видны, предел назван в комментарии. `lastElementChild` у отметки карточки проверяет сам порядок, оставлен.
- Вне этой работы: тесты пяти соседних каталогов (`toggle-button-group`, `filter-control`, `toolbar`, `header`, `rt-host-form-ngmodel`) ищут узлы этих компонентов по классу; названо в PR.

## Второй круг ревью

`review-path.mjs --round-two --serious 4`: нужен. Читали `qa-engineer` и `goal-critic`. Блокирующих 0, серьёзных 1, мелких 8; взяты все.

- Серьёзная: правило линтера отвергало законные строки — разметку с `cfg().opts`, подписи с точкой, ключи. Теперь в самом вызове поиска запрещён любой класс, в прочих строках — только класс кита и слоёв CDK; предел назван в комментарии.
- Мелкие: имя значка у карандаша и кнопок меню, отрицания по голому `rt-icon`, стрелка через место, какая строка без звезды, ширина от слоя до панели.
- Сценарий линтера: 302 строки. Поломки повторены: 33 из 33 красные. Тесты пяти каталогов: 467 из 467.

## Sessions

### 2026-12-01

- RT-2883 влита в ветку эпика, RT-2882 взята: разбор, план.
- План прочитан `product-strategist` и `goal-critic`: блокирующих 2, серьёзных 5 и 8. Взяты все: сценарий правила линтера с плохими и хорошими строками, тест по тексту CSS остаётся, повтор запретов реэкспорта, запись порядка избранного в хранилище, чужие узлы, предел 500 строк, счёт `it` и `expect` до правки.

## Handover of the session

Put together by a hook before the compaction of the context (auto).

**Working tree:** /Users/olgakhutornaya/WebstormProjects/rt-tools
**Branch:** RT-2882-specs-by-qa-dataid

### Where we stand at the minute of the compaction

- **State:** `этап-идёт`
- **Stage:** 1 of 2 — тесты ищут по `qa-dataid` и роли
- **Next step:** красная проверка плана, затем шаг 1.1
- **PR:** not open yet

The progress in full — `docs/tasks/RT-2882-specs-by-qa-dataid/progress.md`; the plan lies next to it.

### Uncommitted

```
 M docs/tasks/RT-2882-specs-by-qa-dataid/progress.md
 M eslint/ui-kit-v2.config.mjs
 M projects/ui-kit-v2/src/lib/components/icon-button/rt-icon-button-content.directive.spec.ts
 M projects/ui-kit-v2/src/lib/components/icon-button/rt-icon-button.component.html
 M projects/ui-kit-v2/src/lib/components/icon-button/rt-icon-button.component.spec.ts
 M projects/ui-kit-v2/src/lib/components/inline-edit/rt-inline-edit.component.html
 M projects/ui-kit-v2/src/lib/components/inline-edit/rt-inline-edit.component.spec.ts
 M projects/ui-kit-v2/src/lib/components/select/rt-select.component.html
 M projects/ui-kit-v2/src/lib/components/select/rt-select.component.spec.ts
?? tools/tests/spec-selectors-lint.test.sh
```

### Commits over the main branch

```
b377cc7e5 docs(rt:ui-kit-v2): первый шаг задачи о тестах начат (RT-2882)
5c45b77b1 docs(rt:ui-kit-v2): план задачи о тестах без CSS-классов (RT-2882)
034987d29 docs(rt:ui-kit-v2): разбор задачи о тестах без CSS-классов (RT-2882)
17a2c4542 [RT-2883] Общие типы кита не лежат в компонентах (#3838)
6f4f524aa docs: папка задачи RT-2883 разобрана в запись архива (RT-2883)
cddf5a8ab docs(rt:ui-kit-v2): связь модели подсказки с общими типами записана в ход задачи (RT-2883)
4477870fe fix(rt:ui-kit-v2): тест общих типов разбирает импорты и имена компилятором после ревью (RT-2883)
bd88ab5a5 fix(rt:ui-kit-v2): общие типы не переотдаются именами, модель подсказки остаётся в подсказке (RT-2883)
39ba6db9b fix(rt:ui-kit-v2): сверка импортов видит расширения и комментарии, план эпика называет снятие имён после второго круга ревью (RT-2883)
f9b20195a Merge branch 'RT-2863-ui-kit-v2-foundations' into RT-2883-core-without-component-models
14a923b24 Merge remote-tracking branch 'origin/main' into RT-2863-ui-kit-v2-foundations
c2fe2d5dc fix(rt:ui-kit-v2): сверка импортов общих типов разбирает путь, исключение линтера сужено после первого круга ревью (RT-2883)
60044c045 refactor(rt:ui-kit-v2): общие типы кита не лежат в компонентах (RT-2883)
94fc78905 docs(rt:ui-kit-v2): план задачи об общих типах кита (RT-2883)
2d85a2fca docs(rt:ui-kit-v2): разбор задачи об общих типах кита (RT-2883)
8a49703e5 Merge remote-tracking branch 'origin/main' into RT-2863-ui-kit-v2-foundations
bdb17c10f [RT-2880] флажок, переключатель, счётчик и радиокнопка показывают ошибку поля по входу choiceState (#3833)
310a68ae1 docs: папка задачи RT-2880 разобрана в запись архива (RT-2880)
311ce5d10 docs(rt:ui-kit-v2): цена и отменённое записаны в ход задачи (RT-2880)
47e7965c5 fix(rt:ui-kit-v2): сверка страниц витрины видит входы общей основы полей выбора (RT-2880)
```

Written by a hook before the compaction of the context. Everything standing here is checked
against the tree: a handover retells what was written and describes the minute it was put together.
