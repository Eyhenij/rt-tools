# Plan

**Task:** RT-2880 · **Branch:** RT-2880-field-state-of-toggles
**Draft:** `docs/specs/ui-kit-v2/proposed/toggle-field-state/`
**Behaviour:** changes

## Points

- **A:** форма отвергла галочку согласия, а человек под ней ничего не видит; у поля ввода ошибка написана и рамка красная
- **This task reaches:** флажок, переключатель, счётчик и радиокнопка внутри `rt-field` с входом `choiceState` показывают текст ошибки, звёздочку и красный вид; поле без входа не меняется
- **Sign:** тесты SC-UKV-2060…2084 и кадры витрины; видит владелец при одобрении вида и человек в форме
- **Milestone G of the epic:** RT-2863, точка C плана `docs/plans/ui-kit-v2-foundations.md`
- **Metric:** нет: починено отсутствие ошибки у четырёх полей; человек увидит её после выпуска кита и входа в разметке приложения

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | `projects/ui-kit-v2/src/lib/components/form-control/rt-form-control.state.ts:RtControlState` — читает состояние контрола формы любого рода, показывает `invalid`, `errors`, `required`; `projects/ui-kit-v2/src/lib/components/form-control/rt-field-control.ts:RtFieldControl` — основа поля выбора: держит отключение, касание и передачу значения, отдаёт состояние ближайшему `rt-field`; `projects/ui-kit-v2/src/lib/components/form-control/rt-field-control.ts:RT_FIELD_CHOICE` — описание поля, у которого поле выбора регистрируется |
| Dependencies | четыре поля → `form-control` → `core`; `rt-field` → `form-control`; `form-control` поля и `rt-field` не импортирует. `rt-field` поставляет `RT_FIELD_CHOICE`, поле выбора находит его внедрением и регистрируется само: признак читает оно, снимать с него нечего |
| Coupling | `projects/ui-kit-v2/src/lib/components/form-control/rt-form-control.base.ts` outgoing 1 → 2; `projects/ui-kit-v2/src/lib/components/form-control/rt-form-control.state.ts` outgoing 0 → 0; `projects/ui-kit-v2/src/lib/components/form-control/rt-field-control.ts` outgoing 0 → 1; `projects/ui-kit-v2/src/lib/components/form-control/index.ts` outgoing 4 → 6; `projects/ui-kit-v2/src/lib/components/field/rt-field.component.ts` outgoing 8 → 8; `projects/ui-kit-v2/src/lib/components/checkbox/rt-checkbox.component.ts` outgoing 4 → 5; `projects/ui-kit-v2/src/lib/components/toggle-switch/rt-toggle-switch.component.ts` outgoing 5 → 6; `projects/ui-kit-v2/src/lib/components/counter/rt-counter.component.ts` outgoing 4 → 5; `projects/ui-kit-v2/src/lib/components/radio-button/rt-radio-button.component.ts` outgoing 4 → 5 |
| Patterns | Information Expert — `projects/ui-kit-v2/src/lib/components/form-control/rt-form-control.state.ts:RtControlState`, состояние читает тот, кто держит контрол; dropped: копия чтения в пятом классе. Template Method — `projects/ui-kit-v2/src/lib/components/form-control/rt-field-control.ts:RtFieldControl`, четыре поля повторяют отключение и связь с формой; dropped: крючки в `RtFormControlBase`, у полей нет крестика и рамки. Mediator — `projects/ui-kit-v2/src/lib/components/form-control/rt-field-control.ts:RT_FIELD_CHOICE`, поле выбора отвечает ближайшему полю и из шаблона обёртки; dropped: запрос по содержимому, он видит вложенные поля и не видит обёрток |
| Terms | «поле выбора» — четыре контрола без набора текста, «признак» — вход `choiceState`; определены в договорённости `docs/specs/ui-kit-v2/proposed/toggle-field-state/spec.md` |
| Input | от формы: контрол прежней привязки, переходник сигнальной формы, контрола нет, контрол сменился на ходу, `requiredTrue` и `required`; сохранённое значение, `null` и число вне границ; от поля: признака нет, признак переключён, рядом ввод кита, несколько полей выбора, вложенное поле, обёртка приложения, позднее появление; отказ — форма не дала контрола, поле молчит. SC-UKV-2060, SC-UKV-2061, SC-UKV-2062, SC-UKV-2063, SC-UKV-2064, SC-UKV-2065, SC-UKV-2066, SC-UKV-2067, SC-UKV-2068, SC-UKV-2069, SC-UKV-2070, SC-UKV-2071, SC-UKV-2072, SC-UKV-2073, SC-UKV-2074, SC-UKV-2075, SC-UKV-2076, SC-UKV-2077, SC-UKV-2078, SC-UKV-2079, SC-UKV-2080, SC-UKV-2081, SC-UKV-2082, SC-UKV-2083, SC-UKV-2084, `projects/ui-kit-v2/src/lib/components/form-control/rt-field-control.spec.ts`, `projects/ui-kit-v2/src/lib/components/form-control/rt-field-control.forms.spec.ts` |
| Bounds | без признака поле, вид и знаки для вспомогательных средств прежние; значение идёт через `NG_VALUE_ACCESSOR`, как раньше; id подписи, режим чтения, загрузка `rt-field` и касание не меняются; новых входов `invalid`, `errors`, `required`, `touched`, `value` у полей выбора нет; событие `change`, регистрация значения и порядок вызовов у каждого поля прежние, счётчик события не шлёт; `writeValue` остаётся у полей; открытие формы ничего в неё не пишет; подписка на контрол одна и живёт в конструкторе; контрол прежней привязки снимается при `registerOnChange` и после создания содержимого, переходник сигнальной формы читается только вычислением; опубликованные описания радиогруппы получают только необязательное поле |
| Priority | сохранность поведения форм приложений выше краткости: прежняя разметка обязана работать как раньше |
| Budget | `projects/ui-kit-v2/src/lib/components/form-control/rt-form-control.state.ts` up to 120 lines; `projects/ui-kit-v2/src/lib/components/form-control/rt-field-control.ts` up to 160 lines; `projects/ui-kit-v2/src/lib/components/form-control/rt-field-control.spec.ts` up to 500 lines; `projects/ui-kit-v2/src/lib/components/form-control/rt-field-control.forms.spec.ts` up to 400 lines; `projects/ui-kit-v2/src/lib/components/form-control/rt-form-control.base.ts` plus 0; `projects/ui-kit-v2/src/lib/components/form-control/index.ts` plus 2; `projects/ui-kit-v2/src/lib/components/field/rt-field.component.ts` plus 50; `projects/ui-kit-v2/src/lib/components/field/rt-field.component.html` plus 2; `projects/ui-kit-v2/src/lib/components/radio-button/rt-radio-group.component.ts` plus 10; `projects/ui-kit-v2/src/lib/components/radio-button/rt-radio-group.token.ts` plus 4; `projects/ui-kit-v2/src/lib/components/checkbox/rt-checkbox.component.ts` plus 0; `projects/ui-kit-v2/src/lib/components/toggle-switch/rt-toggle-switch.component.ts` plus 0; `projects/ui-kit-v2/src/lib/components/counter/rt-counter.component.ts` plus 5; `projects/ui-kit-v2/src/lib/components/radio-button/rt-radio-button.component.ts` plus 5; new code files: 4; new dependencies: 0 |

## Task footprint

| What | Where |
| --- | --- |
| Specs (правится) | `docs/specs/ui-kit-v2/proposed/toggle-field-state/`, `docs/specs/ui-kit-v2/radio-button/spec.md` |
| Laws | `docs/constitution/frontend-application.md`, `docs/constitution/verifiability.md` |
| Rules | `.claude/skills/component-structure/`, `.claude/skills/styling-bem/`, `.claude/skills/kit-approval/` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/form-control/`, `projects/ui-kit-v2/src/lib/components/field/`, `projects/ui-kit-v2/src/lib/components/checkbox/`, `projects/ui-kit-v2/src/lib/components/toggle-switch/`, `projects/ui-kit-v2/src/lib/components/counter/`, `projects/ui-kit-v2/src/lib/components/radio-button/` |
| Changelog (правится) | `projects/ui-kit-v2/CHANGELOG.md` |
| Thresholds | `tools/kit-weight-threshold.json`, `tools/ngdoctor-threshold.json` |

## What counts as done

- Флажок, переключатель, счётчик и радиокнопка внутри `rt-field` с `choiceState` показывают ошибку и звёздочку, а сами краснеют.
- Поле без `choiceState` и поле выбора без формы ведут себя как до правки; открытие сохранённого ничего в форме не меняет.
- Отключение, касание и передача значения четырёх полей стоят в одном классе.
- Владелец одобрил кадры красного вида.
- Полный набор зелёный, два круга ревью прочитаны.

## Stages

### 1. Состояние доходит до `rt-field`

- **Steps:**
    1. Закрепить тестами SC-UKV-2066, 2076 и 2077 прежние запись, тишину при открытии и порядок вызовов у четырёх полей до правки
       Check: `test -f projects/ui-kit-v2/src/lib/components/form-control/rt-field-control.forms.spec.ts && pnpm exec nx test @rt-tools/ui-kit-v2 --maxWorkers=2 --testPathPatterns=rt-field-control.forms` → exit 0
    2. Вынести чтение состояния контрола из основы полей ввода
       Check: `grep -c "class RtControlState" projects/ui-kit-v2/src/lib/components/form-control/rt-form-control.state.ts` → = 1
    3. Написать основу поля выбора и перевести на неё четыре поля, копии отключения снять
       Check: `cat projects/ui-kit-v2/src/lib/components/checkbox/rt-checkbox.component.ts projects/ui-kit-v2/src/lib/components/toggle-switch/rt-toggle-switch.component.ts projects/ui-kit-v2/src/lib/components/counter/rt-counter.component.ts projects/ui-kit-v2/src/lib/components/radio-button/rt-radio-button.component.ts | awk '/extends RtFieldControl/{e++} /registerOnTouched\(|setDisabledState\(|#onChange|#onTouched|isDisabled: Signal/{c++} END{print e*100+c}'` → = 400
    4. Дать `rt-field` вход `choiceState` и написать тесты SC-UKV-2060…2083
       Check: `grep -c "choiceState: InputSignal" projects/ui-kit-v2/src/lib/components/field/rt-field.component.ts` → = 1
- **Readiness sign:** тесты состояния зелёные, прежние тесты `form-control`, `field` и четырёх полей не правлены
- **Verified by:** `pnpm exec nx test @rt-tools/ui-kit-v2 --maxWorkers=2 --testPathPatterns='form-control|field|checkbox|toggle-switch|counter|radio-button'` — «Tests: … passed» без «failed»

### 2. Красный вид и тексты

- **Steps:**
    1. Нарисовать красный вид четырёх полей, тест SC-UKV-2084 и истории витрины: обычный, выбранный, смешанный, карточка, отключённый, две темы
       Check: `pnpm exec nx test @rt-tools/ui-kit-v2 --maxWorkers=2 --testPathPatterns=rt-field-control && grep -q "SC-UKV-2084" projects/ui-kit-v2/src/lib/components/form-control/rt-field-control.spec.ts` → exit 0
    2. Одобрить вид у владельца и записать его слова
       Check: `grep -A3 "Согласия владельца по киту" docs/tasks/RT-2880-field-state-of-toggles/progress.md | grep -c "«"` → >= 1
    3. Описать поля и вход в `CONTEXT.md`, в журнале кита и в спеке, влить договорённость
       Check: `grep -c "RT-2880" projects/ui-kit-v2/CHANGELOG.md` → >= 1
- **Readiness sign:** снимки витрины сошлись с одобренными, спека связана с кодом
- **Verified by:** `node tools/check-specs.mjs` и `node tools/visual-gate.mjs ui-kit-v2 --affected origin/main` — код 0 у обеих

## What this work does not do

- Пометка тронутым при потере фокуса — открытый вопрос `Q-TFS-1`.
- Число счётчика, поднятое до границы без ведома формы, — открытый вопрос `Q-TFS-2`.
- Связь текста ошибки с контролом для программ чтения — открытый вопрос `Q-TFS-3`.
- Звёздочка у поля без подписи: её нет и у поля ввода.
- Радиокнопка на сигнальной привязке — граница спека сигнальных форм.
- Выпуск кита — ручной шаг владельца после слияния эпика; вход в разметку ставит каждое приложение само.
- Остальные задачи эпика RT-2863: RT-2882, RT-2883, RT-3084.
