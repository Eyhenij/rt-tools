# План

**Task:** RT-3933 · **Branch:** RT-3933-chat-widget-fixes
**Путь:** полный · вид кита меняется, новые входы публичного API
**Spec:** `docs/specs/ui-kit-v2/chat-widget/spec.md`
**Behaviour:** changes
**Причина:** макет кита обновлён и опубликован 04.12.2026, а код кита остался прежним, поэтому виджет и рабочий стол расходятся с ним — слово владельца «Измени макет кита: Workspace с белым фоном», разбор в `docs/archive/RT-3933-chat-widget-fixes.md`

## Точки

- **A:** виджет чата, `rt-chat`, `rt-thread-list`, `rt-workspace` и шапка телефона в ките расходятся
  с опубликованным макетом: проверка «я не робот» уже полей, пустая переписка и сбой загрузки
  нарисованы строкой текста, на 768 окно плавает, у первого письма нет сбоя отправки, заглушки
  ошибок серые, у рабочего стола нет белого фона и плоского вида на телефоне, у кнопки меню телефона
  нет точки, тексты виджета в витрине старые.
- **Эта задача доводит до:** в main кита все пятнадцать пунктов брифа повторяют макет, и витрина
  показывает их на 1440, 768 и 375. Потребитель получает их выпуском кита после слияния.
- **Признак:** `node tools/kit-match.mjs numbers <макет> <витрина>` отвечает «N из N», владелец
  одобрил витрину, PR влит в main кита.
- **Milestone G of the epic:** эпика нет: единственная задача своего разбора.
- **Metric:** нет: правка компонентов кита, а не правила или проверки.

## Решение

| Part | What is chosen |
| --- | --- |
| Modules | `projects/ui-kit-v2/src/lib/components/empty-state/rt-empty-state.component.ts:RtEmptyStateComponent` (вход необязательный, вызовы не меняются) — вход `danger`: знак цвета `--rt-color-state-danger` на подложке `--rt-color-state-danger-bg`, так заглушка становится заглушкой ошибки; `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.component.ts:RtChatWidgetComponent` (вход необязательный, вызовы не меняются) — вход `intakeFailed` с сообщением danger под полями, вид `Unavailable` на заглушке ошибки с кнопкой «Попробовать снова», окно во весь экран уже 1080, тело и поле ответа колонкой не шире `--rt-chat-widget-content-max-width` (560) по центру при шапке во всю ширину, слот проверки во всю ширину тела формы; `projects/ui-kit-v2/src/rich-editor/lib/components/chat/rt-chat.component.ts:RtChatComponent` (вызовы не меняются) — пустая лента на заглушке кита (знак, «Сообщений пока нет», описание), ошибка разговора в виде ошибки с заголовком по умолчанию «Разговор не загрузился»; `projects/ui-kit-v2/src/lib/components/thread-list/rt-thread-list.component.ts:RtThreadListComponent` (вызовы не меняются) — ошибка списка в виде ошибки с заголовком по умолчанию «Список не загрузился»; `projects/ui-kit-v2/src/lib/components/workspace/rt-workspace.component.ts:RtWorkspaceComponent` (вход необязательный, вызовы не меняются) — вход `background` (`page` или `surface`) и плоские карточки на белом фоне при ширине до 767.98, на 768 карточки остаются; `projects/ui-kit-v2/src/lib/components/page-header/rail/rt-page-rail.component.ts:RtPageRailComponent` (вызовы не меняются) и `projects/ui-kit-v2/src/lib/components/page-header/rt-page-header.component.ts:RtPageHeaderComponent` (вызовы не меняются) — точка у кнопки меню телефона по `unreadOf` пунктов |
| Dependencies | виджет берёт `rt-empty-state` из основной точки входа кита, как уже берёт `rt-message`; `rt-chat`, `rt-thread-list` и виджет не знают друг о друге, кроме уже существующей связи виджета с `rt-chat`; рейка и шапка берут признак `unread` у разделов, который посчитала `unreadOf` в `rt-page-header.logic.ts`; основная точка входа не импортирует `rich-editor`; модель виджета и подписи кита никого не импортируют |
| Coupling | `projects/ui-kit-v2/src/lib/components/empty-state/rt-empty-state.component.ts` исходящие 4 → 4; `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.component.ts` исходящие 6 → 6; `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.model.ts` исходящие 0 → 0; `projects/ui-kit-v2/src/rich-editor/lib/components/chat/rt-chat.component.ts` исходящие 13 → 13; `projects/ui-kit-v2/src/lib/components/thread-list/rt-thread-list.component.ts` исходящие 14 → 14; `projects/ui-kit-v2/src/lib/components/workspace/rt-workspace.component.ts` исходящие 7 → 7; `projects/ui-kit-v2/src/lib/components/page-header/rail/rt-page-rail.component.ts` исходящие 8 → 8; `projects/ui-kit-v2/src/lib/components/page-header/rt-page-header.component.ts` исходящие 12 → 12; `projects/ui-kit-v2/src/lib/i18n/rt-kit-labels.en.ts` исходящие 0 → 0; циклов нет, импортов мимо входа нет |
| Patterns | Information Expert — `projects/ui-kit-v2/src/lib/components/empty-state/rt-empty-state.component.ts:RtEmptyStateComponent`; цвет ошибки знает сама заглушка, и три компонента включают его одним входом; dropped: свои правила цвета в виджете, чате и списке — три копии одного вида. Information Expert — `projects/ui-kit-v2/src/lib/components/page-header/rt-page-header.logic.ts:unreadOf`; есть ли непрочитанное в меню, уже решает логика шапки, кнопка меню берёт её ответ; dropped: вход «Menu unread» в коде — второе имя того, что уже лежит в пунктах |
| Terms | вид ошибки заглушки, колонка тела окна, фон рабочего стола — записываются в `docs/specs/ui-kit-v2/chat-widget/spec.md` и `CONTEXT.md` компонентов; в глоссарий не идут: слова только этих компонентов. `--rt-chat-widget-content-max-width` — свойство блока виджета, как уже стоящее рядом `--rt-chat-widget-width`: переменная `chat-widget/content-max-width` макета ложится на него |
| Input | от потребителя: `danger` у заглушки, `intakeFailed` у виджета, `background` у рабочего стола (`page`, `surface`), пункты шапки с `unread`, пустая лента и `error` у `rt-chat`, `error` у списка; отказ: `background` вне двух значений не принимается типом, `intakeFailed` во время отправки не показывает сообщение, пункты без `unread` не ставят точку. SC-UKV-2167, `projects/ui-kit-v2/src/lib/components/empty-state/rt-empty-state.component.spec.ts`; SC-UKV-2168, `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.component.spec.ts`; SC-UKV-2169, `projects/ui-kit-v2/src/lib/components/workspace/rt-workspace.component.spec.ts`; SC-UKV-2177, `projects/ui-kit-v2/src/lib/components/page-header/rail/rt-page-rail.component.spec.ts`; SC-UKV-2178, `projects/ui-kit-v2/src/rich-editor/lib/components/chat/rt-chat.component.spec.ts`; SC-UKV-2179, `projects/ui-kit-v2/src/lib/components/thread-list/rt-thread-list.states.spec.ts`; SC-UKV-2180, `projects/ui-kit-v2/src/lib/components/page-header/rt-page-header.component.spec.ts`; SC-UKV-2181 (вид `Unavailable` на заглушке ошибки) и SC-UKV-2182 (окно во весь экран уже 1080, вместо прежнего SC-UKV-2137 «уже 640»), `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.component.spec.ts`; SC-UKV-2176 (ошибка разговора с заголовком по умолчанию), `projects/ui-kit-v2/src/rich-editor/lib/components/chat/rt-chat.component.spec.ts` |
| Bounds | старые входы и выходы всех компонентов не меняются по типу; `rt-workspace` без `background` на ширине 768 и шире рисуется как раньше; вид меняется у всех потребителей в шести местах — пустая лента `rt-chat` (заглушка вместо строки), ошибки `rt-chat` и `rt-thread-list` (вид ошибки), карточки `rt-workspace` уже 768 (плоские), окно виджета во весь экран уже 1080 вместо 640, точка у кнопки меню телефона у всех шапок с непрочитанным, сама `rt-empty-state` без `danger` (строка заголовка в целый пиксель, кнопка без своего отступа сверху, цвета прежние; заглушки таблиц, списков и панелей сдвигаются вместе с ней), — так велит макет; стартовый набор кита растёт на новые входы и подписи, порог веса переписывается в этом PR; сетевых адресов и хранилищ нет |
| Priority | совпадение с макетом над удобством вёрстки: числа витрины должны совпасть с кадрами; простота над гибкостью — один вход на вид, без своих шаблонов |
| Budget | `projects/ui-kit-v2/src/lib/components/empty-state/rt-empty-state.component.ts` до 80; `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.component.ts` до 340; `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.model.ts` до 55; `projects/ui-kit-v2/src/rich-editor/lib/components/chat/rt-chat.component.ts` до 515; `projects/ui-kit-v2/src/lib/components/thread-list/rt-thread-list.component.ts` до 440; `projects/ui-kit-v2/src/lib/components/workspace/rt-workspace.component.ts` до 515; `projects/ui-kit-v2/src/lib/components/page-header/rail/rt-page-rail.component.ts` до 230; `projects/ui-kit-v2/src/lib/components/page-header/rt-page-header.component.ts` до 470; `projects/ui-kit-v2/src/lib/i18n/rt-kit-labels.en.ts` плюс 14; `projects/ui-kit-v2/.storybook/showcase-labels.ru.ts` плюс 14; new code files: 0; new dependencies: 0 |

## След задачи

| Что | Где |
| --- | --- |
| Specs (правится) | `docs/specs/ui-kit-v2/chat-widget/spec.md` |
| Specs (правится) | `docs/specs/ui-kit-v2/chat-widget/scenarios.md` |
| Specs (правится) | `docs/specs/ui-kit-v2/chat-widget/implementation.md` |
| Laws | `docs/constitution/mockups.md` |
| Rules | `.claude/skills/kit-approval/` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/empty-state/rt-empty-state.component.ts` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/empty-state/rt-empty-state.component.scss` |
| Code (правится) | `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.component.ts` |
| Code (правится) | `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.component.html` |
| Code (правится) | `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.component.scss` |
| Code (правится) | `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.model.ts` |
| Code (правится) | `projects/ui-kit-v2/src/rich-editor/lib/components/chat/rt-chat.component.ts` |
| Code (правится) | `projects/ui-kit-v2/src/rich-editor/lib/components/chat/rt-chat.component.html` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/thread-list/rt-thread-list.component.ts` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/thread-list/rt-thread-list.component.html` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/workspace/rt-workspace.component.ts` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/workspace/rt-workspace.component.scss` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/page-header/rail/rt-page-rail.component.ts` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/page-header/rail/rt-page-rail.component.html` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/page-header/rail/rt-page-rail.component.scss` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/page-header/rt-page-header.component.ts` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/page-header/rt-page-header.component.html` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/page-header/rt-page-header.component.scss` |
| Code (правится) | `projects/ui-kit-v2/src/lib/i18n/rt-kit-labels.en.ts` |
| Tests (правится) | `projects/ui-kit-v2/src/lib/components/empty-state/rt-empty-state.component.spec.ts` |
| Tests (правится) | `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.component.spec.ts` |
| Tests (правится) | `projects/ui-kit-v2/src/rich-editor/lib/components/chat/rt-chat.component.spec.ts` |
| Tests (правится) | `projects/ui-kit-v2/src/lib/components/thread-list/rt-thread-list.states.spec.ts` |
| Tests (правится) | `projects/ui-kit-v2/src/lib/components/workspace/rt-workspace.component.spec.ts` |
| Tests (правится) | `projects/ui-kit-v2/src/lib/components/page-header/rail/rt-page-rail.component.spec.ts` |
| Tests (правится) | `projects/ui-kit-v2/src/lib/components/page-header/rt-page-header.component.spec.ts` |
| Showcase (правится) | `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/stories/chat-widget.stories.ts` |
| Showcase (правится) | `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/stories/component/test-chat-widget.component.ts` |
| Showcase (правится) | `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/stories/component/test-chat-widget.component.html` |
| Showcase (правится) | `projects/ui-kit-v2/src/lib/components/empty-state/stories/empty-state.stories.ts` |
| Showcase (правится) | `projects/ui-kit-v2/src/lib/components/workspace/stories/workspace.stories.ts` |
| Showcase (правится) | `projects/ui-kit-v2/src/lib/components/page-header/stories/page-header-vertical.stories.ts` |
| Showcase (правится) | `projects/ui-kit-v2/.storybook/showcase-labels.ru.ts` |
| Showcase | `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/stories/component/test-chat-widget.component.scss` |
| Showcase | `projects/ui-kit-v2/src/lib/components/empty-state/stories/component/test-empty-state.component.ts` |
| Showcase | `projects/ui-kit-v2/src/lib/components/workspace/stories/component/test-workspace.component.ts` |
| Showcase | `projects/ui-kit-v2/src/lib/components/page-header/stories/component/test-page-header-vertical.component.ts` |
| Showcase | `projects/ui-kit-v2/src/lib/components/page-header/stories/component/test-page-header-vertical.component.html` |
| Showcase | `projects/ui-kit-v2/src/lib/components/page-header/stories/component/test-page-header-vertical.data.ts` |
| Showcase | `projects/ui-kit-v2/src/lib/components/thread-list/stories/thread-list-states.stories.ts` |
| Showcase | `projects/ui-kit-v2/src/lib/components/thread-list/stories/component/test-thread-list-states.component.ts` |
| Showcase | `projects/ui-kit-v2/src/lib/components/thread-list/stories/component/test-thread-list-states.component.html` |
| Showcase | `projects/ui-kit-v2/src/rich-editor/lib/components/chat/stories/chat-states.stories.ts` |
| Showcase | `projects/ui-kit-v2/src/rich-editor/lib/components/chat/stories/component/test-chat-states.component.ts` |
| Showcase | `projects/ui-kit-v2/src/rich-editor/lib/components/chat/stories/component/test-chat-states.component.html` |
| Showcase | `projects/ui-kit-v2/src/rich-editor/lib/components/chat/stories/component/chat.fixture.ts` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/molecules-emptystate--danger.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/molecules-emptystate--frame.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/molecules-emptystate--parts.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/molecules-emptystate--presets.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/molecules-emptystate--slots.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/molecules-emptystate--themes.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/molecules-navigation-pageheadervertical--phone-actions--w768.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/molecules-navigation-pageheadervertical--phone-actions.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/molecules-navigation-pageheadervertical--phone-assistant--w768.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/molecules-navigation-pageheadervertical--phone-assistant.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/molecules-navigation-pageheadervertical--phone-dark--w768.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/molecules-navigation-pageheadervertical--phone-dark.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/molecules-navigation-pageheadervertical--phone-filter-select.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/molecules-navigation-pageheadervertical--phone-filters--w768.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/molecules-navigation-pageheadervertical--phone-filters-more.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/molecules-navigation-pageheadervertical--phone-filters-second.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/molecules-navigation-pageheadervertical--phone-filters.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/molecules-navigation-pageheadervertical--phone-menu--w768.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/molecules-navigation-pageheadervertical--phone-menu-disabled--w768.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/molecules-navigation-pageheadervertical--phone-menu-disabled.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/molecules-navigation-pageheadervertical--phone-menu-nested--w768.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/molecules-navigation-pageheadervertical--phone-menu-nested.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/molecules-navigation-pageheadervertical--phone-menu-unread--w768.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/molecules-navigation-pageheadervertical--phone-menu-unread.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/molecules-navigation-pageheadervertical--phone-menu.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/molecules-navigation-pageheadervertical--phone-page--w768.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/molecules-navigation-pageheadervertical--phone-page.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/molecules-navigation-pageheadervertical--phone-tabs-more--w768.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/molecules-navigation-pageheadervertical--phone-tabs-more.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/molecules-navigation-pageheadervertical--phone-without-tabs--w768.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/molecules-navigation-pageheadervertical--phone-without-tabs.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/molecules-navigation-pageheadervertical--rail--w768.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/molecules-navigation-pageheadervertical--rail-disabled--w768.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/molecules-navigation-pageheadervertical--rail-disabled.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/molecules-navigation-pageheadervertical--rail-short--w768.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/molecules-navigation-pageheadervertical--rail-short.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/molecules-navigation-pageheadervertical--rail.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/organisms-chat-chat--error-and-placeholder.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/organisms-chat-chat--messenger--w1441.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/organisms-chat-chat--messenger.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/organisms-chat-chat--playground--w1441.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/organisms-chat-chat--playground.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/organisms-chat-chat--thread--w1441.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/organisms-chat-chat--thread.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/organisms-chat-chat-widget--captcha-failed.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/organisms-chat-chat-widget--captcha.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/organisms-chat-chat-widget--collapsed-unread.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/organisms-chat-chat-widget--collapsed.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/organisms-chat-chat-widget--conversation.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/organisms-chat-chat-widget--empty.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/organisms-chat-chat-widget--intake-failed.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/organisms-chat-chat-widget--intake-sending.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/organisms-chat-chat-widget--intake.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/organisms-chat-chat-widget--loading.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/organisms-chat-chat-widget--phone-collapsed.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/organisms-chat-chat-widget--phone-conversation.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/organisms-chat-chat-widget--phone-intake.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/organisms-chat-chat-widget--phone-unavailable.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/organisms-chat-chat-widget--playground.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/organisms-chat-chat-widget--presets.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/organisms-chat-chat-widget--send-failed.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/organisms-chat-chat-widget--tablet-conversation.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/organisms-chat-chat-widget--tablet-intake.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/organisms-chat-chat-widget--tablet-unavailable.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/organisms-chat-chat-widget--unavailable.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/organisms-chat-fill--short-1081.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/organisms-chat-fill--short-375.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/organisms-chat-page--page.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/organisms-chat-threadlist--error-and-placeholders.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/organisms-workspace-breakpoint--phone-dark.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/organisms-workspace-breakpoint--phone-details-dark.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/organisms-workspace-breakpoint--phone-details.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/organisms-workspace-breakpoint--phone.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/organisms-workspace-workspace--active--w1080.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/organisms-workspace-workspace--active--w768.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/organisms-workspace-workspace--active.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/organisms-workspace-workspace--presets--w1080.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/organisms-workspace-workspace--presets--w768.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/organisms-workspace-workspace--presets.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/organisms-workspace-workspace--slots--w1080.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/organisms-workspace-workspace--slots--w768.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/organisms-workspace-workspace--slots.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/organisms-workspace-workspace--surface--w1080.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/organisms-workspace-workspace--surface--w768.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/organisms-workspace-workspace--surface.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/organisms-workspace-workspace--themes--w1080.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/organisms-workspace-workspace--themes--w768.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/organisms-workspace-workspace--themes.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/organisms-workspace-workspace--widths--w1080.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/organisms-workspace-workspace--widths--w768.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/organisms-workspace-workspace--widths.png` |
| Docs (правится) | `projects/ui-kit-v2/src/lib/components/empty-state/CONTEXT.md` |
| Docs (правится) | `projects/ui-kit-v2/src/lib/components/workspace/CONTEXT.md` |
| Docs (правится) | `projects/ui-kit-v2/src/lib/components/thread-list/CONTEXT.md` |
| Docs (правится) | `projects/ui-kit-v2/src/lib/components/page-header/CONTEXT.md` |
| Docs (правится) | `projects/ui-kit-v2/src/rich-editor/lib/components/chat/CONTEXT.md` |
| Weight (правится) | `tools/kit-weight-threshold.json` |
| Approvals (правится) | `docs/tasks/RT-3933-chat-widget-fixes/approvals.md` |

Все файлы кита выше меняют вид, поэтому макет, совпадение и витрина по `kit-approval`. Макет уже
нарисован и опубликован: наборы и оси, которые повторяет код, сняты из файла vyV42sJXccfKNG8yFSCpSL
в `docs/tasks/RT-3933-chat-widget-fixes/figma-sets.json`. Пункт 6 (свой несостоявшийся ответ в виде
мессенджера) и пункт 7 (разговор не выбран) в коде уже есть — отметка сбоя с повтором и заглушка
`defaultEmpty`; они сверяются числами на этапе 3. Пункт 8 — только макет: в коде текст пузыря и так
поле сообщения. Окно во весь экран встаёт уже 1080 — порог `$rt-bp-lg` кита: на 768 окно во весь
экран, на 1440 плавает; полоса 769–1079 тоже получает окно во весь экран. Плоские карточки рабочего
стола стоят под порогом «до 767.98», потому что `place-max(768px)` кита включает 768, а на 768
карточки остаются.

Тексты брифа, которые код и витрина повторяют дословно: быстрые вопросы «Сколько стоит?», «Как
подключить канал?», «Как попробовать демо?»; подсказка «Ответ продублируем на эту почту»; вводный
текст «Задайте вопрос — ответим в этом окне и продублируем ответ на вашу почту.»; сбой первого
письма «Сообщение не отправилось. Проверьте подключение к интернету и отправьте ещё раз.»; заголовки
«Сообщений пока нет», «Переписка не загрузилась», «Разговор не загрузился», «Список не загрузился»,
кнопка «Попробовать снова».

## What counts as done

- Владелец одобрил макет кита; запись стоит в `approvals.md`.
- Витрина показывает все пятнадцать пунктов на 1440, 768 и 375; числа витрины совпадают с макетом
  N из N.
- Владелец одобрил витрину; запись стоит в `approvals.md`.
- PR влит в main кита, номер PR отправлен запустившей сессии.

## Этапы

### 1. Одобрение макета

- **Steps:**
    1. Получить одобрение макета кита
       Check: `grep -c '^- \*\*Макет:\*\*' docs/tasks/RT-3933-chat-widget-fixes/approvals.md` → = 1
- **Readiness sign:** слово владельца о макете записано, оси макета сняты.
- **Verified by:** `grep -c 'Background=surface\|fullscreen tablet\|Menu unread\|intake failed' docs/tasks/RT-3933-chat-widget-fixes/figma-sets.json` — 9 и больше.

### 2. Код

- **Steps:**
    1. Добавить заглушке вид ошибки
       Check: `set -o pipefail; pnpm exec nx test @rt-tools/ui-kit-v2 --skip-nx-cache --output-style=stream --testFile=rt-empty-state.component --testNamePattern=SC-UKV-2167 --maxWorkers=2 2>&1 | grep -Eo '[0-9]+ passed' | tail -1 | awk '{print $1}'` → >= 1
    2. Поправить виджет: слот проверки, сбой первого письма, заглушка ошибки, окно во весь экран уже 1080, колонка 560, подписи
       Check: `set -o pipefail; pnpm exec nx test @rt-tools/ui-kit-v2 --skip-nx-cache --output-style=stream --testFile=rt-chat-widget.component --testNamePattern='SC-UKV-2168|SC-UKV-2181|SC-UKV-2182' --maxWorkers=2 2>&1 | grep -Eo '[0-9]+ passed' | tail -1 | awk '{print $1}'` → >= 3
    3. Поставить пустую ленту и ошибку `rt-chat` на заглушку кита
       Check: `set -o pipefail; pnpm exec nx test @rt-tools/ui-kit-v2 --skip-nx-cache --output-style=stream --testFile=rt-chat.component --testNamePattern='SC-UKV-2178|SC-UKV-2176' --maxWorkers=2 2>&1 | grep -Eo '[0-9]+ passed' | tail -1 | awk '{print $1}'` → >= 2
    4. Поставить ошибку списка разговоров на вид ошибки
       Check: `set -o pipefail; pnpm exec nx test @rt-tools/ui-kit-v2 --skip-nx-cache --output-style=stream --testFile=rt-thread-list.states --testNamePattern=SC-UKV-2179 --maxWorkers=2 2>&1 | grep -Eo '[0-9]+ passed' | tail -1 | awk '{print $1}'` → >= 1
    5. Добавить рабочему столу вход фона и плоские карточки уже 768
       Check: `set -o pipefail; pnpm exec nx test @rt-tools/ui-kit-v2 --skip-nx-cache --output-style=stream --testFile=rt-workspace.component --testNamePattern=SC-UKV-2169 --maxWorkers=2 2>&1 | grep -Eo '[0-9]+ passed' | tail -1 | awk '{print $1}'` → >= 1
    6. Поставить точку непрочитанного у кнопки меню рейки
       Check: `set -o pipefail; pnpm exec nx test @rt-tools/ui-kit-v2 --skip-nx-cache --output-style=stream --testFile=rt-page-rail.component --testNamePattern=SC-UKV-2177 --maxWorkers=2 2>&1 | grep -Eo '[0-9]+ passed' | tail -1 | awk '{print $1}'` → >= 1
    7. Поставить точку непрочитанного у кнопки меню шапки
       Check: `set -o pipefail; pnpm exec nx test @rt-tools/ui-kit-v2 --skip-nx-cache --output-style=stream --testFile=rt-page-header.component --testNamePattern=SC-UKV-2180 --maxWorkers=2 2>&1 | grep -Eo '[0-9]+ passed' | tail -1 | awk '{print $1}'` → >= 1
    8. Пройти линтер и типы кита
       Check: `pnpm exec nx run-many -t lint typecheck -p @rt-tools/ui-kit-v2 >/dev/null && grep -c 'intakeFailed' projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.component.ts` → >= 1
    9. Переписать порог веса кита
       Check: `set -o pipefail; pnpm run check:kit-weight >/dev/null && git diff --name-only main...HEAD -- tools/kit-weight-threshold.json | wc -l | tr -d ' '` → = 1
- **Readiness sign:** тесты сценариев SC-UKV-2167…2169 и SC-UKV-2176…2182 зелёные, линтер и типы кита чистые, вес в пороге.
- **Verified by:** `pnpm exec nx run-many -t lint typecheck -p @rt-tools/ui-kit-v2` — без ошибок.

### 3. Витрина и совпадение

- **Steps:**
    1. Показать новые состояния в витрине на 1440, 768 и 375: виджет, чат, список, заглушка, рабочий стол, шапка
       Check: `set -o pipefail; grep -hoE 'export const (IntakeFailed|Danger|Surface|PhoneMenuUnread)\b' projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/stories/chat-widget.stories.ts projects/ui-kit-v2/src/lib/components/empty-state/stories/empty-state.stories.ts projects/ui-kit-v2/src/lib/components/workspace/stories/workspace.stories.ts projects/ui-kit-v2/src/lib/components/page-header/stories/page-header-vertical.stories.ts | sort -u | wc -l | tr -d ' '` → = 4
    2. Повторить тексты брифа в подписях и историях
       Check: `set -o pipefail; grep -ohE 'Сколько стоит\?|Как подключить канал\?|Как попробовать демо\?|Ответ продублируем на эту почту|Задайте вопрос — ответим в этом окне и продублируем ответ на вашу почту\.|Сообщение не отправилось\. Проверьте подключение к интернету и отправьте ещё раз\.|Сообщений пока нет|Переписка не загрузилась|Разговор не загрузился|Список не загрузился|Попробовать снова' projects/ui-kit-v2/.storybook/showcase-labels.ru.ts projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/stories/component/test-chat-widget.component.ts | sort -u | wc -l | tr -d ' '` → = 11
    3. Завести свойство колонки 560 в стилях виджета
       Check: `grep -c 'rt-chat-widget-content-max-width: 560px' projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.component.scss` → = 1
    4. Снять числа витрины всего блока и сравнить с макетом
       Check: `node tools/kit-match.mjs numbers docs/tasks/RT-3933-chat-widget-fixes/figma-numbers.json docs/tasks/RT-3933-chat-widget-fixes/showcase-numbers.json` → exit 0
    5. Получить одобрение витрины
       Check: `grep -c '^- \*\*Витрина:\*\*' docs/tasks/RT-3933-chat-widget-fixes/approvals.md` → = 1
- **Readiness sign:** витрина совпадает с макетом N из N, владелец одобрил её.
- **Verified by:** `node tools/check-kit-approval.mjs` — ответ без отказа.

### 4. Тексты

- **Steps:**
    1. Записать новые входы и состояния в описание виджета и его сценарии
       Check: `grep -c 'SC-UKV-2168' docs/specs/ui-kit-v2/chat-widget/scenarios.md` → >= 1
    2. Записать вид ошибки заглушки, фон рабочего стола и точку меню в описания компонентов
       Check: `set -o pipefail; grep -lE 'danger|background|unreadOf|не загрузился' projects/ui-kit-v2/src/lib/components/empty-state/CONTEXT.md projects/ui-kit-v2/src/lib/components/workspace/CONTEXT.md projects/ui-kit-v2/src/lib/components/page-header/CONTEXT.md projects/ui-kit-v2/src/lib/components/thread-list/CONTEXT.md projects/ui-kit-v2/src/rich-editor/lib/components/chat/CONTEXT.md | wc -l | tr -d ' '` → = 5
    3. Сверить описания с кодом
       Check: `node tools/check-specs.mjs >/dev/null && grep -c 'SC-UKV-2176' docs/specs/ui-kit-v2/chat-widget/scenarios.md` → >= 1
- **Readiness sign:** описания называют новые входы, проверка описаний чистая.
- **Verified by:** `node tools/check-doc-paths.mjs` — без отказа.

## What this work does not do

- Не публикует библиотеку Figma. Выпуск кита в npm идёт своим шагом после слияния.
- Не перерисовывает макет: он уже несёт все пункты, оси сняты в `figma-sets.json`.
- Не трогает код виджета у потребителя.
