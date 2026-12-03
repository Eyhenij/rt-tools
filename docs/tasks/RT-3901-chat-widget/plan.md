# План

**Task:** RT-3901 · **Branch:** RT-3901-chat-widget
**Draft:** `docs/specs/ui-kit-v2/proposed/chat-widget/`
**Behaviour:** changes

## Точки

- **A:** в ките нет виджета чата поддержки: сайт собирает кнопку, окно, форму первого письма и
  переписку сам, и макет такой страницы из библиотеки Figma не рисуется. У «Rail Item» в макете точку
  непрочитанного не включить: эллипс скрыт и не связан со свойством, хотя код точку рисует по `unread`.
- **Эта задача доводит до:** в библиотеке Figma стоит набор «Chat Widget» со всеми состояниями брифа на
  трёх ширинах, у «Rail Item» и строки меню телефона есть свойство «Indicator»; в ките выпущен
  `rt-chat-widget` с теми же состояниями в витрине.
- **Признак:** `npm view @rt-tools/ui-kit-v2 version` отвечает версией новее 0.56.0, в которой
  `@rt-tools/ui-kit-v2/rich-editor` отдаёт `RtChatWidgetComponent`; набор «Chat Widget» и «Rail Item»
  со свойством «Indicator» видны в библиотеке файла «Design System V2».
- **Milestone G of the epic:** эпика нет: единственная задача своего разбора.
- **Metric:** нет: это новый компонент, а не улучшение правила или проверки.

## Решение

| Part | What is chosen |
| --- | --- |
| Modules | `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.component.ts:RtChatWidgetComponent` — рисует кнопку и окно виджета по входам и отдаёт действия выходами; `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.logic.ts:canSendIntake` — решает, можно ли отправить форму первого письма; `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.logic.ts:withQuickQuestion` — дописывает быстрый вопрос к набранному тексту; `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.model.ts:IRtChatWidget` — типы входов и выходов виджета; `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget-captcha.directive.ts:RtChatWidgetCaptchaDirective` — отмечает шаблон потребителя под проверку «я не робот» |
| Dependencies | виджет импортирует `rt-chat` через его вход `chat/index.ts`, основную точку входа кита и `@rt-tools/core`; логика не импортирует ничего; `rt-chat` виджет не знает; основная точка входа кита виджет не импортирует |
| Coupling | `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/` исходящие 3; `projects/ui-kit-v2/src/rich-editor/public-api.ts` исходящие 4 → 5; циклов нет, импортов мимо входа нет |
| Patterns | Composite — `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.component.ts:RtChatWidgetComponent`; виджет собран из готовых `rt-chat`, `rt-field`, `rt-icon-button`, а не рисует их заново; dropped: своя лента и своя форма — вторая копия переписки. Strategy — `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.model.ts:ERtChatWidgetView`; вид тела выбирается строкой таблицы, а не цепочкой условий; dropped: три булевых входа, у которых бывают невозможные сочетания |
| Terms | кнопка виджета, окно, вид, форма первого письма, быстрый вопрос, проверка «я не робот» — определены в `docs/specs/ui-kit-v2/proposed/chat-widget/spec.md`; в глоссарий не идут: слова только этого компонента |
| Input | от потребителя: открытость, вид, счётчик, лента, быстрые вопросы, флаги отправки и закрытой отправки, текст сбоя проверки, подписи; от человека: имя, почта, сообщение, нажатия. Отказ: неверная почта, пустое поле, нажатие во время отправки — форма не уходит. SC-UKV-2112, `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.logic.spec.ts` |
| Bounds | `rt-chat` и его входы не меняются; основная точка входа кита и стартовый набор не растут; вход `IRtPageHeader.Item.unread` не меняется; новых сетевых адресов и хранилищ нет |
| Priority | простота над гибкостью: виджет без сервисов, всё входами и выходами; совпадение с макетом над удобством вёрстки |
| Budget | `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.component.ts` до 260; `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.logic.ts` до 60; `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.model.ts` до 60; `projects/ui-kit-v2/src/rich-editor/public-api.ts` плюс 1; `projects/ui-kit-v2/src/lib/i18n/rt-kit-labels.en.ts` плюс 16; `projects/ui-kit-v2/.storybook/showcase-labels.ru.ts` плюс 16; new code files: 7; new dependencies: 0 |

## След задачи

| Что | Где |
| --- | --- |
| Specs (правится) | `docs/specs/ui-kit-v2/proposed/chat-widget/spec.md` |
| Specs (правится) | `docs/specs/ui-kit-v2/proposed/chat-widget/scenarios.md` |
| Laws | `docs/constitution/mockups.md` |
| Rules | `.claude/skills/kit-approval/` |
| Code (правится) | `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.component.ts` |
| Code (правится) | `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.component.html` |
| Code (правится) | `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.component.scss` |
| Code (правится) | `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.logic.ts` |
| Code (правится) | `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.model.ts` |
| Code (правится) | `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget-captcha.directive.ts` |
| Code (правится) | `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/index.ts` |
| Code (правится) | `projects/ui-kit-v2/src/rich-editor/public-api.ts` |
| Code (правится) | `projects/ui-kit-v2/src/lib/i18n/rt-kit-labels.en.ts` |
| Tests (правится) | `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.logic.spec.ts` |
| Tests (правится) | `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.component.spec.ts` |
| Showcase (правится) | `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/stories/chat-widget.stories.ts` |
| Showcase (правится) | `projects/ui-kit-v2/.storybook/showcase-labels.ru.ts` |
| Showcase (правится) | `projects/ui-kit-v2/.storybook/__snapshots__/` |
| Coverage | `tools/kit-coverage-allowlist.json` |
| Approvals (правится) | `docs/tasks/RT-3901-chat-widget/approvals.md` |

Файлы кита с изменением вида: все файлы папки `chat-widget/` — новый компонент, поэтому макет,
совпадение и витрина по `kit-approval`. Свойство «Indicator» меняет только макет: код точки уже есть
во входе `IRtPageHeader.Item.unread`. Компонент «Пункт меню телефона / с иконкой, непрочитанное»
помечен устаревшим и не удаляется: на него ссылаются экземпляры в макетах.

## What counts as done

- В файле «Design System V2» у «Rail Item» и «Пункт меню телефона / с иконкой» есть булево свойство
  «Indicator», включающее точку.
- В том же файле стоит набор «Chat Widget» со всеми состояниями брифа, плавающим окном и окном во
  весь экран.
- `rt-chat-widget` в витрине показывает те же состояния на 1440, 768 и 375; числа витрины совпадают с
  макетом N из N.
- Владелец одобрил макет и витрину; записи стоят в `approvals.md`.
- Код влит в main, кит выпущен версией новее 0.56.0, библиотека Figma опубликована.

## Этапы

### 1. Макет

- **Steps:**
    1. Связать точку «Rail Item» и строки меню телефона со свойством «Indicator»
       Check: `grep -c '"Indicator#' docs/tasks/RT-3901-chat-widget/figma-rail.json` → = 2
    2. Нарисовать набор «Chat Widget» со всеми состояниями на двух раскладках
       Check: `node -e "const j=require('./docs/tasks/RT-3901-chat-widget/figma-widget.json');console.log(j.variants.length)"` → >= 20
    3. Получить одобрение макета
       Check: `grep -c '^- \*\*Макет:\*\*' docs/tasks/RT-3901-chat-widget/approvals.md` → = 1
- **Readiness sign:** набор и свойство стоят в файле, владелец одобрил кадры.
- **Verified by:** `grep -c '^- \*\*Макет:\*\*' docs/tasks/RT-3901-chat-widget/approvals.md` — 1.

### 2. Код

- **Steps:**
    1. Написать логику формы и быстрого вопроса с тестами
       Check: `pnpm exec nx test @rt-tools/ui-kit-v2 --testFile=src/rich-editor/lib/components/chat-widget/rt-chat-widget.logic.spec.ts` → exit 0
    2. Написать компонент виджета, подписи кита и вход в `rich-editor`
       Check: `pnpm exec nx test @rt-tools/ui-kit-v2 --testFile=src/rich-editor/lib/components/chat-widget/rt-chat-widget.component.spec.ts` → exit 0
    3. Пройти линтер и типы кита
       Check: `pnpm exec nx run-many -t lint typecheck -p @rt-tools/ui-kit-v2` → exit 0
- **Readiness sign:** тесты сценариев SC-UKV-2110…2117 зелёные.
- **Verified by:** `pnpm exec nx test @rt-tools/ui-kit-v2 --testFile=src/rich-editor/lib/components/chat-widget` — все тесты зелёные.

### 3. Витрина и совпадение

- **Steps:**
    1. Показать все состояния в витрине на 1440, 768 и 375
       Check: `grep -c 'export const' projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/stories/chat-widget.stories.ts` → >= 12
    2. Снять числа витрины всего блока на трёх ширинах и сравнить с макетом: ключи с приставкой
       ширины `w1440.`, `w768.`, `w375.`; образец 1440 и 768 — кадр плавающего окна, 375 — окна во весь
       экран
       Check: `node tools/kit-match.mjs numbers docs/tasks/RT-3901-chat-widget/figma-widget-numbers.json docs/tasks/RT-3901-chat-widget/showcase-widget-numbers.json` → exit 0
    3. Получить одобрение витрины
       Check: `grep -c '^- \*\*Витрина:\*\*' docs/tasks/RT-3901-chat-widget/approvals.md` → = 1
- **Readiness sign:** витрина совпадает с макетом N из N, владелец одобрил её.
- **Verified by:** `node tools/check-kit-approval.mjs` — ответ без отказа.

### 4. Выпуск

- **Steps:**
    1. Влить PR в main
       Check: `git log origin/main -80 --grep=RT-3901 --format=%s` → /RT-3901/
    2. Выпустить кит версией minor запуском `gh workflow run publish-ui-kit-v2.yml -f version=minor`
       после `node tools/check-kit-approval.mjs --publish ui-kit-v2`
       Check: `node -e "fetch('https://cdn.jsdelivr.net/npm/@rt-tools/ui-kit-v2@latest/fesm2022/rt-tools-ui-kit-v2-rich-editor.mjs').then(r=>r.text()).then(t=>console.log(t.includes('RtChatWidgetComponent')))"` → `true`
    3. Опубликовать библиотеку Figma; где вызов её не делает — кнопку жмёт владелец, и его ответ
       «опубликовано» пишется в задачу дословно
       Check: `grep -c '^- \*\*Библиотека:\*\* «' docs/tasks/RT-3901-chat-widget/progress.md` → = 1
- **Readiness sign:** новая версия кита в npm, наборы в библиотеке Figma.
- **Verified by:** `npm view @rt-tools/ui-kit-v2 version` — версия новее 0.56.0.

## What this work does not do

- Не подключает виджет у потребителя: это работа его репозитория.
- Не меняет код точки у пункта меню: вход `unread` уже есть.
- Не делает саму проверку «я не робот»: в ките только слот под неё и текст сбоя от потребителя.
