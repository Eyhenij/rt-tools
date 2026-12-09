# RT-3084 — У каждого места значка кита один вход от glyph

Задача RT-3084 эпика RT-2863, запись от 2026-12-07. Прежний адрес: `docs/tasks/RT-3084-icon-single-input/`.

## Согласия владельца по киту

### Согласия владельца по киту

План одобрен 02.12.2026; файлы кита без смены вида названы в плане списком. Смена рисунка 31 имени без знака в шрифте лежит в чистой логике `rt-icon-glyph.logic.ts` и названа владельцу в вопросе об одобрении.

- **Без вида:** «Одобряю план RT-3084 (Recommended)»

## The owner request

> бери весь эпик в работу

> тащи эпик в работу и иди по задачам эпика

> важно не сломать в апка то что сохранено у юзеров

> Все задачи эпика (Recommended)

> чего ждеш?

Карточка RT-3084: «Один вход иконки во всех компонентах — глиф Material (`string`). Отдельный вход
имени кита убрать. Имя кита свести к глифу: рисунок кита остаётся способом отрисовки глифа
(`materialPairOf` и `glyphStrategy: 'map-first'`), а не отдельным входом. `rt-icon` принимает только
`glyph`; `name` уходит. Имена входов унифицировать. Строковые входы без типа переходят на тот же вход.
Размер и цвет префикса поля задаются токенами, а не зашиты в шаблон. Имена кита без пары Material
перечислить и решить для каждого.» Признаки: ни у одного компонента нет входа типа `IRtIcon.Name`;
префикс `rt-select` с глифом `history` и иконка `rt-icon-button` с тем же глифом рисуются одним
способом при обеих стратегиях; миграция описана в журнале таблицей «старый вход → новый»; тесты и
витрина обновлены.

План эпика: «Не снимает старые входы иконки без пометки об устаревании: сколько версий их держать,
спрашивается у владельца в начале RT-3084».

## What is already in the tree

- Входов типа `IRtIcon.Name` у компонентов около 45. Среди них `name` у `rt-icon`; `icon` у
  `rt-icon-button`, `rt-empty-state`, `rt-tab`, `rt-menu-item`, `rt-menu`, `rt-tag`, `rt-message`,
  `rt-notifications-bell`; `iconEnd` у `rt-tag`; `prevIcon`, `nextIcon` у `rt-pagination`; `iconOn`,
  `iconOff` у `rt-toggle-switch`; `fieldIcon` у `rt-inline-edit`; `iconLeft` у пяти полей, у
  `rt-input` ещё `iconRight`; `emptyIcon` у шести списков; `closeIcon` у `rt-action-bar`;
  `invitationIcon`, `invitationButtonIcon`, `clearIcon` у `rt-dynamic-selector` и `rt-dynamic-input`;
  `emptyPreviewIcons` у `rt-thread-list`. В настройках кита — `invitationButtonIcon` и `clearIcon`.
- Глиф (`string`) уже принимают `rt-icon`, `rt-icon-button`, `rt-empty-state`, `rt-tab`,
  `rt-menu-item` (`glyph`), `rt-dynamic-selector` и `rt-dynamic-input` (`invitationGlyph`).
- Строка без типа: `rtButton` (`icon`, `loadingIcon`), `rt-image-upload` (`chooseIcon`),
  `rt-speed-menu` (`icon`).
- Как рисуется значок, решает `resolveIconGlyph` в `rt-icon-glyph.logic.ts`. Имя кита побеждает
  глиф. Глиф, равный имени кита, по `map-first` рисуется рисунком кита, по `font` — шрифтом; имена,
  которых шрифт не нарисует (`ico-plus`, `docBox`), — рисунком кита.
- В приложениях и библиотеках этого дерева входы иконок кита задают шесть файлов. Остальной код,
  который их задаёт, лежит вне дерева и меняется только по выпуску кита.
- Эпик шторок RT-3746 (PR #3809, черновик, конфликтует с главной) правит 177 файлов кита. Общие с
  этой задачей компоненты: `rt-aside`, `rt-autocomplete`, `rtButton`, `rt-dynamic-selector`,
  `rt-icon-button`, `rt-multiselect` и другие.

## Questions and answers

- **Сколько держать старые входы.** Рекомендация: до RT-3836, не меньше одной версии кита, с
  пометкой об устаревании; снимаются вместе с устаревшими именами таблицы. Если убрать сразу,
  приложения придётся переводить в момент обновления кита. Ответ владельца на рекомендацию:
  «чего ждеш?». Принят как согласие; подтверждается одобрением плана.
- **Начинать ли до слияния RT-3746.** Рекомендация: начать сейчас; кто вливается вторым, переносит
  правки общих компонентов. Ответ тот же: «чего ждеш?».

Закрыто без вопроса:

- Сохранённое у людей: имена значков в записях настроек не хранятся, ключи не меняются.
- Законы и правила не правятся.
- Одна задача: правка откатывается целиком.

## Решения разбора

- **Старый вход рисует как прежде, пока его не сняли.** Имя кита из старого входа рисуется рисунком
  кита при любой стратегии. Новый вход рисуется по стратегии приложения. Rejected: сменить тип
  старого входа на `string` — при стратегии `font` у приложений сменится вид без их правки.
- **Имена нового входа строятся от `glyph`.** У шести компонентов `glyph` уже есть и не меняется.
  Rejected: назвать новый вход `icon` — это имя занято старым входом, а держать оба под одним именем
  нельзя.
- **Размер и цвет префикса поля — токены с прежними значениями.** Вид по умолчанию не меняется.

## What is left unclear

- Полный перечень имён входов и имён кита без пары Material — в плане, таблицей.
- Порядок с RT-3746: кто вливается вторым, переносит правки общих компонентов.

**Описание фичи:** docs/specs/ui-kit-v2/proposed/icon-single-input/

**Tasks of the grill:** 1

## Решения по ходу

- **Рабочее дерево — эта копия, ветка от ветки эпика `RT-2863-ui-kit-v2-foundations`.** Affected stage of the plan: 1.
- **Начато до слияния RT-3746 по слову владельца «чего ждеш?»; кто вливается вторым, переносит правки общих компонентов.** Affected stage of the plan: 2.
- **`projects/ui-kit-v2/src/lib/components/icon/rt-icon-glyph.logic.ts` превышение: 86 строк вместо 70 — форматтер ставит каждое из 31 имени без знака в шрифте на свою строку, список держится рядом с правилом, которое его читает.** Affected stage of the plan: 1.
- **2026-12-02. Проверки шагов 2.1 и 3.1 заменены сверкой своих историй витрины; сверка всей витрины идёт отдельно, перед ревью и в наборе перед отправкой.** После правки `rt-icon` она снимает 1289 кадров за 13,5 минуты, а движок меряет шаг с пределом 540 с. Прогон до замены: 1289 из 1289 снимков совпали. Владелец выбрал: «Сузить две проверки (Recommended)»; правка плана после коммита движком отказана, замена записана строками ниже. Affected stage of the plan: 2, 3.
- **Проверка шага 2.1 заменена:** `ls projects/ui-kit-v2/.storybook/__snapshots__/molecules-forms-select--start-icon.png && node tools/visual-gate.mjs ui-kit-v2 'select-start-icon'` → exit 0 · слово владельца: «Сузить две проверки (Recommended)»
- **Проверка шага 3.1 заменена:** `grep -q "Замер SC-UKV-2112:" docs/tasks/RT-3084-icon-single-input/progress.md && ! grep -rqE '\b(icon|iconLeft|iconRight|emptyIcon|closeIcon|prevIcon|nextIcon|iconOn|iconOff|fieldIcon|iconEnd|chooseIcon|loadingIcon)=|\[(icon|iconLeft|emptyIcon|closeIcon|iconEnd)\]=' apps libs --include='*.html' && node tools/visual-gate.mjs ui-kit-v2 'icon-one-glyph'` → exit 0 · слово владельца: «Сузить две проверки (Recommended)»
- **Чтение своего устаревшего входа внутри компонента — точечное отключение `sonarjs/deprecation` с причиной: старый вход рисует до RT-3836, правило TypeScript дерева разрешает такое отключение.** Affected stage of the plan: 1.
- **`projects/ui-kit-v2/src/lib/components/aside/rt-aside.component.ts` outgoing 15 → 16, превышение: место значка решает общая функция `rtIconPlace` входа значка.** Новых циклов и импортов в обход входа нет. Affected stage of the plan: 2.
- **`projects/ui-kit-v2/src/lib/components/dynamic-selector/list/rt-dynamic-selector-list.component.ts` outgoing 8 → 9, превышение: место кнопки очистки решает `rtIconPlace`.** Affected stage of the plan: 2.
- **`projects/ui-kit-v2/src/lib/components/dynamic-selector/rt-dynamic-selector-icons.base.ts` outgoing 0 → 4, превышение: базовый класс берёт ещё умолчания настроек кита, план считал три связи.** Affected stage of the plan: 2.
- **`projects/ui-kit-v2/src/lib/components/dynamic-selector/rt-dynamic-selector-parts.model.ts` outgoing 3 → 4, превышение: модель частей несёт место кнопки очистки типом `IRtIconPlace`.** Affected stage of the plan: 2.
- **`projects/ui-kit-v2/src/lib/components/image-upload/rt-image-upload.component.ts` outgoing 11 → 12, превышение: место кнопки выбора решает `rtGlyphPlace`.** Affected stage of the plan: 2.
- **`projects/ui-kit-v2/src/lib/components/menu/rt-menu.component.ts` outgoing 7 → 8, превышение: место значка кнопки меню решает `rtIconPlace`.** Affected stage of the plan: 2.
- **`projects/ui-kit-v2/src/lib/components/pagination/rt-pagination.component.ts` outgoing 8 → 9, превышение: места стрелок решает `rtIconPlace`.** Affected stage of the plan: 2.
- **`projects/ui-kit-v2/src/lib/components/speed-menu/rt-speed-menu.component.ts` outgoing 7 → 8, превышение: место значка кнопки решает `rtGlyphPlace`.** Affected stage of the plan: 2.
- **`projects/ui-kit-v2/src/lib/components/table/rt-table.component.ts` outgoing 23 → 24, превышение: место значка пустой таблицы решает `rtIconPlace`.** Affected stage of the plan: 2.
- **`projects/ui-kit-v2/src/lib/components/tabs/rt-tab.directive.ts` outgoing 3 → 4, превышение: место значка пустой вкладки решает `rtIconPlace`.** Affected stage of the plan: 2.
- **Число новых файлов кода 9 вместо 7, превышение — это новых файлов кода на два больше: тест мест значка чатов и обёртка мест истории одного глифа.** `projects/ui-kit-v2/src/rich-editor/lib/components/chat/rt-chat-icon-places.spec.ts` — чат и чат с ассистентом лежат во входе редактора, и тест мест иконки кита их не подключает; тест в 494 строки `rt-ai-chat.component.spec.ts` их не вместил. `projects/ui-kit-v2/src/lib/components/icon/stories/component/test-icon-one-glyph-places.component.ts` — Angular Doctor не пускает три компонента в одном файле истории. Affected stage of the plan: 2, 3.
- **`projects/ui-kit-v2/src/lib/components/select/stories/select-start-icon.stories.ts` превышение: история четырёх полей с иконкой начала, которую план называет словами, а не путём.** Affected stage of the plan: 2.
- **`projects/ui-kit-v2/src/lib/components/icon/stories/icon-one-glyph.stories.ts` превышение: история «один глиф в разных местах», которую план называет словами, а не путём.** Affected stage of the plan: 3.
- **`projects/ui-kit-v2/src/lib/components/icon/stories/component/test-icon-one-glyph-places.component.ts` превышение: места истории одного глифа вынесены из файла истории по правилу одного компонента на файл.** Affected stage of the plan: 3.
- **Договорённость влита отдельным подразделом `docs/specs/ui-kit-v2/icon-single-input/`, а не в спеку значка `icon-material-names`.** Сценарии обеих вместе дают 584 строки при пределе 500. Префикс сценариев тот же, номера не менялись. Affected stage of the plan: 3.
- **Цена:** 39 старых входов остаются до RT-3836, и пока у мест значка по два входа. Два круга ревью нашли 10 серьёзных промахов: витрина, описания и тесты отставали от новых входов, а у меню быстрых действий пустая строка снимала значок. Все исправлены. Слияние свежей главной ветки в эпик отложено на следующий шаг: номера сценариев совпали, и четыре файла кита вышли за 500 строк.
- **Отменено:** снятие старых входов и вход Material у пункта меню перенесены в RT-3836; значки, сохранённые в данных пользователей, — в RT-3872.

## Цитаты из разбора и хода работы

- План одобрен владельцем: «Одобряю план».

- План после правок одобрен владельцем выбором: «Одобряю план RT-3084 (Recommended)».

## Одобрение плана

«Одобряю план RT-3084 (Recommended)»

## Чем подтверждено

- Сверка витрины по ветке: 1290 снимков из 1290 совпали; тесты кита 1265 из 1265.
- Тесты затронутых компонентов: 645 из 645 после первого круга. После второго круга lint, typecheck, test и build по затронутым проектам зелёные, 156 задач.
- Замер в витрине: значок начала четырёх полей 16×16 px, цвет rgb(103, 103, 103) без токенов поля; с токенами поля 24×24 px и заданный цвет — под base и material.
- Ревью: путь полный. Первый круг — серьёзных 7; `review-path.mjs --round-two --serious 7` — второй круг нужен. Второй круг — серьёзных 3, все исправлены.

## Оставшийся шаг

- RT-3836 снимает 39 старых входов не раньше следующей минорной версии кита; в её карточке в комментарии записано 38 — верно 39.
- Свежая главная ветка вливается в ветку эпика отдельным шагом после этого PR: при пробном слиянии совпали номера сценариев эпика и главной, и четыре файла кита вышли за 500 строк.
