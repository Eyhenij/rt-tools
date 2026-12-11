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
- **Цена:** пять новых файлов кода вместо одного по плану (две истории и две обёртки витрины учтены счётчиком наравне с логикой порога); вес кита плюс 51 байт; 19 эталонов витрины, из них 10 прежних пересняты; набор перед пушем трижды красный — ссылка на снятую запись архива, снимки витрины, бинарник пакета правил после слияния main 0.52.0; три мелкие находки `qa-engineer` к описанию рабочего стола
- **Отменено:** нет
- **Отступление от «Что считается готовым»:** прежние истории чата изменились в 10 эталонах (`chat-fill`, `chat-scheduled`, `chat-widget` на 375 и 480): скрепку вложений при выключенных вложениях убирает SC-UKV-2257, это задуманный итог правки кнопки-значка, а не регресс
- **Файл добавлен:** `projects/ui-kit-v2/.storybook/__snapshots__/organisms-chat-chat-widget--phone-confirm-email.png` — эталон переснят: скрепка вложений скрыта по SC-UKV-2257
- **Файл добавлен:** `projects/ui-kit-v2/.storybook/__snapshots__/organisms-chat-chat-widget--phone-conversation.png` — эталон переснят: скрепка вложений скрыта по SC-UKV-2257
- **Файл добавлен:** `projects/ui-kit-v2/.storybook/__snapshots__/organisms-chat-chat-widget--phone-signed-in.png` — эталон переснят: скрепка вложений скрыта по SC-UKV-2257
- **Файл добавлен:** `projects/ui-kit-v2/.storybook/__snapshots__/organisms-chat-fill--long-375.png` — эталон переснят: скрепка вложений скрыта по SC-UKV-2257
- **Файл добавлен:** `projects/ui-kit-v2/.storybook/__snapshots__/organisms-chat-fill--long-480.png` — эталон переснят: скрепка вложений скрыта по SC-UKV-2257
- **Файл добавлен:** `projects/ui-kit-v2/.storybook/__snapshots__/organisms-chat-fill--short-375.png` — эталон переснят: скрепка вложений скрыта по SC-UKV-2257
- **Файл добавлен:** `projects/ui-kit-v2/.storybook/__snapshots__/organisms-chat-scheduled--bar-375.png` — эталон переснят: скрепка вложений скрыта по SC-UKV-2257
- **Файл добавлен:** `projects/ui-kit-v2/.storybook/__snapshots__/organisms-chat-scheduled--feed-375.png` — эталон переснят: скрепка вложений скрыта по SC-UKV-2257
- **Файл добавлен:** `projects/ui-kit-v2/.storybook/__snapshots__/organisms-chat-scheduled--long-label-375.png` — эталон переснят: скрепка вложений скрыта по SC-UKV-2257
- **Файл добавлен:** `projects/ui-kit-v2/.storybook/__snapshots__/organisms-chat-scheduled--unbroken-label-375.png` — эталон переснят: скрепка вложений скрыта по SC-UKV-2257
- **Файл добавлен:** `projects/ui-kit-v2/.storybook/__snapshots__/organisms-chat-operator-desk--desktop.png` — эталон новой истории рабочего стола (шаг 2.1)
- **Файл добавлен:** `projects/ui-kit-v2/.storybook/__snapshots__/organisms-chat-operator-desk--phone-details.png` — эталон новой истории рабочего стола (шаг 2.1)
- **Файл добавлен:** `projects/ui-kit-v2/.storybook/__snapshots__/organisms-chat-operator-desk--phone-talk.png` — эталон новой истории рабочего стола (шаг 2.1)
- **Файл добавлен:** `projects/ui-kit-v2/.storybook/__snapshots__/organisms-chat-operator-desk--tablet-details.png` — эталон новой истории рабочего стола (шаг 2.1)
- **Файл добавлен:** `projects/ui-kit-v2/.storybook/__snapshots__/organisms-chat-operator-desk--tablet-talk.png` — эталон новой истории рабочего стола (шаг 2.1)
- **Файл добавлен:** `projects/ui-kit-v2/.storybook/__snapshots__/organisms-workspace-person--email-confirmed.png` — эталон новой истории карточки человека (шаг 2.2)
- **Файл добавлен:** `projects/ui-kit-v2/.storybook/__snapshots__/organisms-workspace-person--email-not-confirmed.png` — эталон новой истории карточки человека (шаг 2.2)
- **Файл добавлен:** `projects/ui-kit-v2/.storybook/__snapshots__/organisms-workspace-person--same-person.png` — эталон новой истории карточки человека (шаг 2.2)
- **Файл добавлен:** `projects/ui-kit-v2/.storybook/__snapshots__/organisms-workspace-person--visitor.png` — эталон новой истории карточки человека (шаг 2.2)

## Sessions

### 2026-12-11

- Ветка взята от RT-4139: её правки страницы входа ещё не в главной.
- Записана отметка одобрения плана (`plan-red`, fingerprint `cee1ef9bae2e`), пройдены шаги 1.1–1.4, 2.1–2.2, 3.1–3.3.
- Живая проверка в Chrome (`http://localhost:6007`) и сверка с Figma (`9157:870`, `9157:1053`, `7281:2656`): `node tools/kit-match.mjs numbers` → 86 из 86 чисел. Ждёт слова владельца по витрине (шаг 2.3).
- Список тредов в Operator Desk переключён на новый вид мессенджера (`messenger`, вкладки, значки каналов); владелец одобрил витрину («Одобряю витрину RT-4140»), записано в `approvals.md`.
- 1-й круг ревью (полный путь: `qa-engineer`, `goal-critic`, `product-strategist`): серьёзных находок 0; единственное замечание `qa-engineer` (medium — файлы обёртки `test-workspace-details-person.component.{ts,html}` вне таблицы «След задачи») списано, т.к. оба файла оформлены строками `Файл добавлен` и `Превышение следа` в этом файле, `node tools/plan-drift.mjs` — код 0. Второй круг не требуется (`review-path --round-two --serious 0`).
- Повторное чтение диффа `qa-engineer` после коммитов с дымовыми тестами и снятием архива: `PLAN-DIFF … match`, две находки low. Порог `singleColumnBreakpoint` выше 1080 даёт вид середины шире 1080 — списано: `workspace/CONTEXT.md` уже запрещает порог выше 1080. При `narrowView` вызов `openAside()` ничего не показывает — исправлено в `workspace/CONTEXT.md` и `workspace/Overview.mdx`: кнопка сведений в этом виде меняет `narrowView`. Чтение исправления дало ещё одну находку low: список «Края» в `workspace/CONTEXT.md` не знал вида `narrowView` — исправлено там же.
- Набор перед пушем: красный шаг `test:affected` (снимки витрины). Десять эталонов на 375 и 480 (`chat-fill`, `chat-scheduled`, `chat-widget`) держали скрепку вложений при выключенных вложениях — это неисправность `hidden`, которую чинит SC-UKV-2257; пересняты. У пяти историй Operator Desk эталонов не было — сняты. Истории карточки человека не давали кадра без корня показа — добавлен `snapshot.fullPage`, как у `workspace-details-states`, четыре эталона сняты. Кадры просмотрены; второй подъём витрины в режиме сверки — 58 из 58.
