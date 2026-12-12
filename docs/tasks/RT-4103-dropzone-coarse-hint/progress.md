# Progress

## Where we stand

Rewritten by every session, not appended to.

- **State:** `этапы-кончились`
- **Stage:** 3 of 3 — все шаги измерены
- **Done:** макет и витрина одобрены, совпадение 19 из 19, касания измерены, текст для приложения записан, договорённость влита в `docs/specs/ui-kit-v2/empty-state-drag-hint/`
- **Next step:** набор push (два круга ревью закрыты), затем разбор папки и PR в `RT-4089-phone-review-fixes`
- **PR:** not open yet

## Steps

- `[x]` done · `[>]` going on right now · `[ ]` not begun

- [x] 1.1 Draw at the width 375 the framed drop zone with the icon and the choose button and without the title, next to the same zone at the desktop width with the title, in the Figma file of the second kit, measure it and record the owner's approval with the frame link in the approvals of the task
- [x] 2.1 Write the spec SC-UKV-2273 of the input and SC-UKV-2275 of the image upload
- [x] 2.2 Add the input `dragHint` and its host class to `RtEmptyStateComponent`, and mark the drop zone of the image upload
- [x] 2.3 Write the styles spec SC-UKV-2274 and the rule that hides the title of a marked empty state under `pointer: coarse`
- [x] 2.4 Run the image upload suite with the mark
- [x] 3.1 Add the story `DragHint` of the empty state, framed with an icon, a title and a choose button, write the input into the overview, take its snapshot, and shoot the touched story files against their references: the old stories of the empty state stay unchanged
- [x] 3.2 Measure `DragHint` against the frame, show the story to the owner and record the match and the showcase approval
- [x] 3.3 Open `DragHint` in Safari on the iPhone simulator and in the pinned Chrome and write a line «Касания:» with the title height on each into the progress, in the form «Safari 0 px, Chrome N px»
- [x] 3.4 Write the text of the application's edit into the progress under «Текст для приложения»: a line «Место:» for each drop zone of the application (the payout file, the photos), with `dragHint` where it is a `rt-empty-state` with an action and its own touch rule where it is not; that the edit works after the kit release and the package update; that iPad hides the hint too
- [x] 3.5 Bind the rules of the agreement to the code, mark the covered scenarios and merge the agreement into the domain spec `docs/specs/ui-kit-v2/empty-state-drag-hint/`, removing its directory under `proposed/`

## Decisions along the way

- **Ветка переименована в `RT-4103-dropzone-coarse-hint`** — признак записи сторожа (`.claude/rt-kit/defaults/shell.sh`, `rt_shell_writes_default`) находит слово `touch` в пути `…-touch-hint` и отказывает командам движка `plan-read` и `plan-red` по полному пути; ветка не была на сервере. Affected stage of the plan: 1. Ошибка движка — в находки эпика.

- **Проверка шага 2.2 заменена:** `set -o pipefail; pnpm exec nx test @rt-tools/ui-kit-v2 --testFile=src/lib/components/empty-state/rt-empty-state.component.spec.ts --testNamePattern=SC-UKV-2273 --maxWorkers=2 --skip-nx-cache --output-style=static 2>&1 | sed 's/\x1b\[[0-9;]*m//g' | grep -cE '^Tests:.* [1-9][0-9]* passed'` → >= 1
- **Проверка шага 2.3 заменена:** `set -o pipefail; pnpm exec nx test @rt-tools/ui-kit-v2 --testFile=src/lib/components/empty-state/rt-empty-state.styles.spec.ts --testNamePattern=SC-UKV-2274 --maxWorkers=2 --skip-nx-cache --output-style=static 2>&1 | sed 's/\x1b\[[0-9;]*m//g' | grep -cE '^Tests:.* [1-9][0-9]* passed'` → >= 1
- **Проверка шага 2.4 заменена:** `set -o pipefail; pnpm exec nx test @rt-tools/ui-kit-v2 --testFile=src/lib/components/image-upload/rt-image-upload.component.spec.ts --testNamePattern=SC-UKV-2275 --maxWorkers=2 --skip-nx-cache --output-style=static 2>&1 | sed 's/\x1b\[[0-9;]*m//g' | grep -cE '^Tests:.* [1-9][0-9]* passed'` → >= 1

- **Превышение:** `projects/ui-kit-v2/src/lib/components/empty-state/stories/component/test-empty-state.component.ts` outgoing 2 → 3 — история DragHint показывает зону с кнопкой «Выбрать файл», как в макете, и обёртке нужна директива кнопки кита.

- **Чужое красное: снимок `organisms-chat-operator-desk--phone-talk`** — обёртка `projects/ui-kit-v2/src/rich-editor/lib/components/chat/stories/component/test-operator-desk.component.ts` (функция `today`) строит время ленты от сегодняшнего дня, на телефоне лента показывает дату; эталон снят 11.12.2026, прогон 12.12.2026 даёт 0,53 % расхождения — только даты. Пришло с RT-4140, моя правка его не трогает: остальные 530 кадров 93 файлов историй совпали. Affected stage of the plan: 3.

- **Файл добавлен:** `projects/ui-kit-v2/src/rich-editor/lib/components/chat/stories/component/test-operator-desk.component.ts` — на телефоне время ленты в закреплённом дне 11.12.2026: снимок PhoneTalk краснел каждые сутки и ронял проверку шага 3.1 и набор push; владелец: «Починить здесь».
- **Файл добавлен:** `projects/ui-kit-v2/src/rich-editor/lib/components/chat/stories/component/test-operator-desk.component.html` — реплики стали вычисляемым значением, шаблон читает `messages()`.

- **Касания:** история `DragHint` — Safari на симуляторе iPhone 17 рисует значок и «Выбрать файл» без заголовка, Safari 0 px, Chrome 19 px
- **Цена:** у `rt-empty-state` новый вход и одно медиаправило; обёртка истории тянет директиву кнопки (связность 2 → 3); история рабочего стола оператора правлена попутно, чтобы её снимок не краснел каждые сутки. Два круга ревью нашли 0 серьёзных и 7 мелких промахов, все исправлены или списаны с причиной. Affected stage of the plan: 3.
- **Отменено:** правка листа приложения — владелец берёт её текстом («то что нужно в приложении править дай мне текстом я разберусь»); отдельный текст подсказки для касаний — выбор владельца «Скрыть подсказку». Affected stage of the plan: 3.
- **Почему заменены проверки шагов 2.2–2.4** — jest этого дерева и с `--verbose` не печатает имена тестов, строка «✓ SC-UKV-…» не появляется никогда; отбор по имени сценария и строка «Tests: … N passed» проверяют то же. Affected stage of the plan: 2.

## Текст для приложения

Правка приложения после выпуска кита с входом `dragHint` и обновления пакета `@rt-tools/ui-kit-v2` в приложении; до обновления вход неизвестен и сборка упадёт.

- **Место:** вкладка «Файл выплат» — зона «Перетащите CSV из кабинета … или выберите файл»: это `rt-empty-state framed` с кнопкой «Выбрать файл» внутри `rt-file-drop`. Добавить атрибут `dragHint` на `rt-empty-state`. На касании заголовок уйдёт, останутся значок и кнопка.
- **Место:** фото — зона «Перетащите кадры сюда». Код этой зоны в дереве кита не лежит и не читался, поэтому даны оба случая. Если это `rt-empty-state` с кнопкой выбора — тоже атрибут `dragHint`. Если подсказка — свой текст вне `rt-empty-state` или в зоне нет кнопки — своё правило: `@media (pointer: coarse) { .<класс подсказки> { display: none; } }`; зону без кнопки на касании нельзя оставлять пустой, кнопку выбора тогда добавить.
- iPad тоже прячет подсказку: его основной ввод — палец, это `pointer: coarse` (решение договорённости). С мышью или трекпадом на iPad подсказка видна.

## Первый круг ревью

Три роли, блокеров нет; серьёзных находок 0.

- Исправлено: правило скрытия бьёт только свой заголовок (`>`), вложенная в слот заглушка не теряет заголовок — qa.
- Исправлено: условие «только с действием» во входе `dragHint` и в строке обзора — qa.
- Исправлено: хрупкий счёт всех `display: none` листа в SC-UKV-2274 заменён проверкой заголовка — goal-critic, product-strategist.
- Исправлено: в тексте для приложения сказано, почему место «фото» дано двумя случаями — goal-critic.
- Списано: превышение связности обёртки истории 2 → 3 и файлы истории рабочего стола оператора — уже записаны выше решениями с причиной, называются в PR.
- Списано: `(hover: none)` у загрузки изображения против `pointer: coarse` — решение договорённости.

## Второй круг ревью

Нужен по `review-path --round-two --serious 0` (правка листа стилей). Три роли, блокеров нет.

- Исправлено: проверка SC-UKV-2274 ловит скрытие заголовка и в списке селекторов (`[^{]*`) — qa, goal-critic.
- Исправлено: SC-UKV-2273 держит заголовок прямым потомком хоста, на чём стоит дочерний селектор — product-strategist.
- Исправлено: строка обзора выровнена форматтером — goal-critic.
- Перемерено после `>`: Safari на симуляторе iPhone 17 — значок и «Выбрать файл», заголовка нет.

## Sessions

### 2026-12-12

- Ветка взята от `RT-4089-phone-review-fixes` (b5e9df001), карточка в работе.
- Копия шаблона папки несла штамп пакета и не правилась; папка собрана заново без шаблона.
- Найдено место в ките: `rt-empty-state` печатает заголовок, `rt-file-drop` его не видит.
- План прошёл четыре круга ролей: проверки шагов 2.2–2.4, 3.1, 3.3–3.5 ужесточены, бюджет шаблона «plus 1», текст для приложения со списком мест.
- Витрина одобрена: «если матчится с макетами то одобряю», совпадение 19 из 19; касания измерены в Safari на симуляторе iPhone 17.
