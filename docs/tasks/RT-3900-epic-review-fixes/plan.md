# План

**Task:** RT-3900 · **Branch:** RT-3900-epic-review-fixes
**Spec:** `docs/specs/ui-kit-v2/aside/sheet-actions/spec.md`
**Behaviour:** changes

## Точки

- **A:** на телефоне панель падает, когда приложение меняет список её кнопок; Escape в поле выбора теряет отмеченное без вопроса; раздел чата русской админки показывает английские тексты об отказе и пустом отборе.
- **Эта задача доводит до:** список кнопок меняется без ошибки, и кнопки стоят на своих местах; Escape спрашивает, как «×» и подложка; тексты раздела чата — русские.
- **Признак:** каждая ошибка поведения закрыта тестом, который без правки красный; после слияния задачи проверки PR эпика #3809 зелёные на новом коммите.
- **Milestone G of the epic:** правки эпика влиты в главную ветку; эта задача снимает ошибки, найденные ревью PR эпика. PR эпика остаётся черновиком.
- **Metric:** нет: правится код кита и админки, не правило.

## Решение

| Part | What is chosen |
| --- | --- |
| Modules | `projects/ui-kit-v2/src/lib/components/aside/rt-aside-node-home.ts:RtAsideNodeHome` — помнит место узла меткой и отвечает за него Angular; `projects/ui-kit-v2/src/lib/components/aside/rt-aside-node-place.ts:RtAsideNodePlace` — переносит узлы и возвращает их к меткам; `projects/ui-kit-v2/src/lib/components/popover/rt-sheet-templates.directive.ts:RT_SHEET_TEMPLATES` — отдаёт шаблоны поля только его шаблону; `projects/ui-kit-v2/src/lib/components/bottom-sheet/rt-bottom-sheet.logic.ts:holdActionFocus` — уводит фокус с выключившегося значка шапки на шторку |
| Dependencies | перенос импортирует метку, метка никого; пять полей берут токен из входа `popover`; поле шторку не импортирует |
| Coupling | `projects/ui-kit-v2/src/lib/components/aside/rt-aside-node-place.ts` outgoing 0 → 1; `projects/ui-kit-v2/src/lib/components/aside/rt-aside-node-home.ts` outgoing 0 → 0; `projects/ui-kit-v2/src/lib/components/popover/rt-popover-sheet-options.directive.ts` outgoing 2 → 2; `projects/ui-kit-v2/src/lib/components/bottom-sheet/rt-bottom-sheet.component.ts` outgoing 15 → 15; `projects/ui-kit-v2/src/lib/components/select/rt-select.component.ts` outgoing 14 → 14; `projects/ui-kit-v2/src/lib/components/multiselect/rt-multiselect.component.ts` outgoing 20 → 20 |
| Patterns | Proxy — `projects/ui-kit-v2/src/lib/components/aside/rt-aside-node-home.ts:RtAsideNodeHome`, на месте узла стоит метка-комментарий; `parentNode` перенесённого узла отвечает её родителем, а вставка родителя перед этим узлом встаёт перед меткой; сам перенос читает настоящего родителя: узел, который приложение сняло, забывается, переставленный — переносится заново; dropped: возврат кнопок домой перед каждой проверкой приложения, он теряет нажатия |
| Terms | новых нет: «место узла» и «перенос» уже стоят в описании `RtAsideNodePlace` |
| Input | от приложения: кнопка вставлена перед перенесённой, две кнопки из разных мест — шапки и «⋮» — меняются местами, кнопка снята; от человека: Escape на кнопке поля при изменённой отметке и без неё. SC-UKV-2110 и SC-UKV-2111, `projects/ui-kit-v2/src/lib/components/aside/rt-aside-sheet-actions-list.spec.ts` |
| Bounds | входы и события кита прежние, вид прежний; `exportAs` у `rtSheetMore` добавляется; от 481 точки ничего не меняется, кроме шторки даты и периода, закрытой при расширении окна |
| Priority | надёжность над краткостью: падение панели дороже сорока строк |
| Budget | `projects/ui-kit-v2/src/lib/components/aside/rt-aside-node-home.ts` up to 90 lines; `projects/ui-kit-v2/src/lib/components/aside/rt-aside-node-place.ts` plus 20; `projects/ui-kit-v2/src/lib/components/bottom-sheet/rt-bottom-sheet.logic.ts` plus 40; `projects/ui-kit-v2/src/lib/components/multiselect/rt-multiselect.component.ts` plus 4; new code files: 1; new dependencies: 0 |

## След задачи

Вид ни одного файла кита из этой таблицы не меняется.

| What | Where |
| --- | --- |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/aside/rt-aside-node-home.ts` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/aside/rt-aside-node-place.ts` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/aside/rt-aside.component.ts` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/aside/rt-aside.component.scss` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/aside/footer/rt-aside-footer.component.ts` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/select/rt-select.component.ts` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/multiselect/rt-multiselect.component.ts` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/autocomplete/rt-autocomplete.component.ts` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/dynamic-selector/rt-dynamic-selector.component.ts` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/table/filter-header/rt-table-filter-header.component.ts` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/popover/rt-sheet-templates.directive.ts` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/popover/rt-popover-sheet-options.directive.ts` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/popover/index.ts` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/bottom-sheet/rt-bottom-sheet.component.ts` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/bottom-sheet/rt-bottom-sheet.logic.ts` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/bottom-sheet/rt-sheet-more.directive.ts` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/date-range/rt-date-range.component.ts` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/date-picker/rt-date-picker.component.ts` |
| Code (правится) | `libs/message-bus-admin/common/core/util/src/lib/admin-labels.ts` |
| Tests (правится) | `projects/ui-kit-v2/src/lib/components/aside/rt-aside-sheet-actions-list.spec.ts` |
| Tests (правится) | `projects/ui-kit-v2/src/lib/components/select/rt-select-sheet-pick.spec.ts` |
| Tests (правится) | `projects/ui-kit-v2/src/lib/components/multiselect/rt-multiselect-sheet-review.spec.ts` |
| Tests (правится) | `projects/ui-kit-v2/src/lib/components/autocomplete/rt-autocomplete-sheet-pick.spec.ts` |
| Tests (правится) | `projects/ui-kit-v2/src/lib/components/date-picker/rt-date-picker-sheet-footer.spec.ts` |
| Tests (правится) | `projects/ui-kit-v2/src/lib/components/popover/rt-popover-sheet-options.directive.spec.ts` |
| Tests (правится) | `projects/ui-kit-v2/src/lib/components/bottom-sheet/rt-bottom-sheet-focus.spec.ts` |
| Tests (правится) | `projects/ui-kit-v2/src/lib/components/date-range/rt-date-range-sheet-footer.spec.ts` |
| Tests (правится) | `apps/message-bus-admin-e2e/src/chat-section.spec.ts` |
| Tests (правится) | `apps/auth-example-e2e/src/locale-sheet.spec.ts` |
| Docs (правится) | `projects/ui-kit-v2/src/lib/components/popover/Overview.mdx` |
| Docs (правится) | `projects/ui-kit-v2/src/lib/components/popover/CONTEXT.md` |
| Docs (правится) | `projects/ui-kit-v2/src/lib/components/aside/CONTEXT.md` |
| Docs (правится) | `projects/ui-kit-v2/src/lib/components/bottom-sheet/CONTEXT.md` |
| Specs (правится) | `docs/specs/ui-kit-v2/aside/sheet-actions/scenarios.md` |
| Specs (правится) | `docs/specs/ui-kit-v2/sheet-stack/scenarios.md` |
| Specs (правится) | `docs/specs/ui-kit-v2/date-range/scenarios.md` |
| Specs (правится) | `docs/specs/ui-kit-v2/scenarios.md` |
| Weight (правится) | `tools/kit-weight-threshold.json` |
| Tools (правится) | `tools/doc-paths-allowlist.json` |
| Plans (правится) | `docs/plans/sheet-actions-layout.md` |

## Что считается сделанным

- Кнопки подвала панели в шторке можно вставить, убрать и поменять местами: ошибки нет, каждая стоит на своём месте, а вне шторки порядок тот, что дало приложение. Фокус на кнопке шапки остаётся на ней.
- Escape в поле выбора и выборе нескольких при неприменённой отметке показывает вопрос; без неё закрывает шторку.
- В разделе чата русской админки нет английских подписей кита.
- Описание второго экрана «⋮» называет настоящий тип, и `#more="rtSheetMore"` собирается в тесте вложенной панели.
- Панель внутри чужого поля открывается на телефоне со своей шапкой. Компонент приложения, который сам берёт `RtSheetTemplatesDirective` хост-директивой, отдаёт шаблоны строкой `viewProviders`; это сказано в описании и в PR.
- «Применить» периода без правки событие не шлёт; шторка даты и периода не открывается сама после возврата узкого окна; поле, выключенное при открытой шторке, ничего не пишет.
- Значок шапки, выключившийся под фокусом, отдаёт фокус шторке; «назад» второго экрана возвращает фокус на «⋮» и в шторках полей.
- В плане эпика стоят строка и точка RT-3900.

## Этапы

### 1. Сценарии

- **Steps:**
    1. Восемь сценариев SC-UKV-2110…2117 стоят в спеках
       Check: `awk '/^### SC-UKV-211[0-7] /{n++} END{print n+0}' docs/specs/ui-kit-v2/aside/sheet-actions/scenarios.md docs/specs/ui-kit-v2/sheet-stack/scenarios.md docs/specs/ui-kit-v2/date-range/scenarios.md` → = 8
- **Readiness sign:** все восемь номеров стоят в файлах сценариев.
- **Verified by:** тот же вызов — «8».

### 2. Панель

- **Steps:**
    1. Список кнопок панели меняется при открытой шторке без ошибки
       Check: `set -o pipefail; pnpm exec nx test @rt-tools/ui-kit-v2 --skip-nx-cache --output-style=stream --testFile=rt-aside-sheet-actions-list --testNamePattern=SC-UKV-2110 --maxWorkers=2 2>&1 | grep -Eo '[0-9]+ passed' | tail -1` → `4 passed`
- **Readiness sign:** вставка, обмен, снятие и фокус зелёные.
- **Verified by:** тот же вызов — «4 passed».

### 3. Поля и шторка

- **Steps:**
    1. Escape поля выбора и выбора нескольких спрашивает о неприменённом
       Check: `set -o pipefail; pnpm exec nx test @rt-tools/ui-kit-v2 --skip-nx-cache --output-style=stream --testFile=select-sheet --testNamePattern=SC-UKV-2111 --maxWorkers=2 2>&1 | grep -Eo '[0-9]+ passed' | tail -1` → `2 passed`
    2. Панель внутри чужого поля открывается со своей шапкой
       Check: `set -o pipefail; pnpm exec nx test @rt-tools/ui-kit-v2 --skip-nx-cache --output-style=stream --testFile=rt-popover-sheet-options --testNamePattern=SC-UKV-2112 --maxWorkers=2 2>&1 | grep -Eo '[0-9]+ passed' | tail -1` → `1 passed`
    3. Фокус остаётся в шторке после «Сбросить» и после «назад»
       Check: `set -o pipefail; pnpm exec nx test @rt-tools/ui-kit-v2 --skip-nx-cache --output-style=stream --testFile=rt-bottom-sheet-focus --testNamePattern='SC-UKV-211[34]' --maxWorkers=2 2>&1 | grep -Eo '[0-9]+ passed' | tail -1` → `2 passed`
    4. Период не сообщает о неизменном значении, и его шторка не открывается сама
       Check: `set -o pipefail; pnpm exec nx test @rt-tools/ui-kit-v2 --skip-nx-cache --output-style=stream --testFile=rt-date-range-sheet-footer --testNamePattern='SC-UKV-211[56]' --maxWorkers=2 2>&1 | grep -Eo '[0-9]+ passed' | tail -1` → `2 passed`
    5. Выключенное поле «Применить» и «Готово» шторки не пишут — пять полей
       Check: `set -o pipefail; pnpm exec nx test @rt-tools/ui-kit-v2 --skip-nx-cache --output-style=stream --testFile=sheet --testNamePattern=SC-UKV-2117 --maxWorkers=2 2>&1 | grep -Eo '[0-9]+ passed' | tail -1` → `5 passed`
- **Readiness sign:** двенадцать тестов этапа зелёные.
- **Verified by:** те же вызовы — «2», «1», «2», «2» и «5 passed».

### 4. Админка и тексты

- **Steps:**
    1. Подписи раздела чата, которых не было в русском наборе, переведены
       Check: `grep -cE "^    (uiLoadErrorHint|uiNothingFound|uiRetry|uiThreadListEmpty|uiThreadListEmptyHint|uiThreadListNothingFoundHint|chatRefreshAria|chatRefreshTooltip|uiAsideDetails|uiResizeDetails|uiResizeList|uiShowDetails):" libs/message-bus-admin/common/core/util/src/lib/admin-labels.ts` → = 12
    2. Описание входов второго экрана называет настоящий тип
       Check: `grep -c "RtSheetMoreDirective" projects/ui-kit-v2/src/lib/components/popover/Overview.mdx` → >= 3
    3. Оба сквозных набора проверяют правки: русские тексты и Escape шторки языка
       Check: `awk '/Проверьте соединение|SC-UKV-2111/{f[FILENAME]=1} END{n=0; for(i in f) n++; print n}' apps/message-bus-admin-e2e/src/chat-section.spec.ts apps/auth-example-e2e/src/locale-sheet.spec.ts` → = 2
    4. В составе плана эпика стоит RT-3900
       Check: `grep -cE "^\| 11 +\| RT-3900 " docs/plans/sheet-actions-layout.md` → = 1
- **Readiness sign:** подписи, описание, сквозные тесты и план эпика на месте.
- **Verified by:** те же вызовы — «12», не меньше «3», «2» и «1». Сквозной тест шторки языка держит закрытие без вопроса: неприменённой отметки у языка нет, вопрос проверяют тесты этапа 3.

## Чего эта работа не делает

- Вид шторок не меняется.
- Порядок отборов списка переписок после «Сбросить» остаётся решённым владельцем.
- PR эпика остаётся черновиком и в главную ветку не вливается.
