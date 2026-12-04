# План

**Task:** RT-3916 · **Branch:** RT-3916-chat-quote
**Draft:** `docs/specs/ui-kit-v2/proposed/chat-quote/`
**Behaviour:** changes

## Точки

- **A:** в ленте `rt-chat` не видно, на какое сообщение отвечает реплика. Линия под шапкой разговора
  без подписи стоит на 62, а под шапкой списка — на 70, и приложение правит это своими числами.
- **Эта задача доводит до:** реплика показывает цитату над текстом, а линии под шапками списка и
  разговора совпадают при любом содержимом шапки.
- **Признак:** история витрины `Organisms/Chat/Quote` показывает цитаты в своей и входящей реплике.
  История `Organisms/Chat/Header Line` ставит список и разговор рядом, с порогом одной колонки ниже 768
  и кнопкой сведений в шапке. На ней низ обеих шапок — 70 на ширинах 768, 1080 и 1440, с подписью под
  именем и без неё.
- **Milestone G of the epic:** эпика нет: единственная задача своего разбора.
- **Metric:** нет: это новое поле компонента, а не улучшение правила или проверки.

## Решение

| Part | What is chosen |
| --- | --- |
| Modules | `projects/ui-kit-v2/src/rich-editor/lib/components/chat/rt-chat.model.ts:Quote` — тип цитаты реплики; `projects/ui-kit-v2/src/rich-editor/lib/components/chat/rt-chat.component.ts:RtChatComponent` — рисует цитату в пузыре |
| Dependencies | новых импортов у модулей нет; стили чата знают классы рабочего места, рабочее место чат не знает |
| Coupling | `projects/ui-kit-v2/src/rich-editor/lib/components/chat/rt-chat.component.ts` исходящие 13 → 13; `projects/ui-kit-v2/src/rich-editor/lib/components/chat/rt-chat.model.ts` исходящие 1 → 1; циклов нет |
| Patterns | no pattern: одно поле модели и один узел шаблона, простой вид решает задачу |
| Terms | цитата, отозванная цитата — определены в `docs/specs/ui-kit-v2/proposed/chat-quote/spec.md`; в глоссарий не идут: слова только этого компонента |
| Input | от приложения: цитата с текстом, отозванная цитата, `null`, поля нет. Отказ: у удалённой реплики цитата не рисуется. SC-UKV-2170, `projects/ui-kit-v2/src/rich-editor/lib/components/chat/rt-chat-quote.spec.ts` |
| Bounds | прежние поля реплики и вид реплики без цитаты не меняются; вид шапки в одну колонку и вне рабочего места прежний; основная точка входа кита не растёт |
| Priority | простота над гибкостью: вид цитаты один, без входов оформления |
| Budget | `projects/ui-kit-v2/src/rich-editor/lib/components/chat/rt-chat.model.ts` плюс 14; `projects/ui-kit-v2/src/rich-editor/lib/components/chat/rt-chat.component.ts` плюс 1; new code files: 8; new dependencies: 0 |

## След задачи

| Что | Где |
| --- | --- |
| Specs (правится) | `docs/specs/ui-kit-v2/proposed/chat-quote/spec.md` |
| Specs (правится) | `docs/specs/ui-kit-v2/proposed/chat-quote/scenarios.md` |
| Laws | `docs/constitution/mockups.md` |
| Rules | `.claude/skills/kit-approval/` |
| Code (правится) | `projects/ui-kit-v2/src/rich-editor/lib/components/chat/rt-chat.model.ts` |
| Code (правится) | `projects/ui-kit-v2/src/rich-editor/lib/components/chat/rt-chat.component.ts` |
| Code (правится) | `projects/ui-kit-v2/src/rich-editor/lib/components/chat/rt-chat.component.html` |
| Code (правится) | `projects/ui-kit-v2/src/rich-editor/lib/components/chat/rt-chat-quote.scss` |
| Code (правится) | `projects/ui-kit-v2/src/rich-editor/lib/components/chat/rt-chat-messenger.scss` |
| Tests (правится) | `projects/ui-kit-v2/src/rich-editor/lib/components/chat/rt-chat-quote.spec.ts` |
| Showcase (правится) | `projects/ui-kit-v2/src/rich-editor/lib/components/chat/stories/chat-quote.stories.ts` |
| Showcase (правится) | `projects/ui-kit-v2/src/rich-editor/lib/components/chat/stories/chat-header-line.stories.ts` |
| Showcase (правится) | `projects/ui-kit-v2/.storybook/__snapshots__/` |
| Texts (правится) | `projects/ui-kit-v2/src/rich-editor/lib/components/chat/CONTEXT.md` |
| Approvals (правится) | `docs/tasks/RT-3916-chat-quote/approvals.md` |

Вид меняют `rt-chat.component.html`, `rt-chat-quote.scss` и `rt-chat-messenger.scss`, поэтому макет,
совпадение и витрина идут по `kit-approval`. Кадры Figma: цитата — узел 8995:6712, шапки — 8995:7059.

## What counts as done

- Реплика с `quote` показывает черту, имя автора и до двух строк текста над своим текстом. Так у своей и
  входящей, в обычном виде и в `messenger`.
- При `muted` текст цитаты — приглушённый курсив.
- Снимки прежних историй чата без цитаты не изменились, кроме страницы переписки.
- На 768, 1080 и 1440 линии под шапками списка и разговора совпадают, с подписью под именем и без неё.
  Шесть измерений из браузера стоят в `approvals.md`. Поиск списка и кнопки разговора стоят на одной
  середине.
- На залитом своём пузыре `messenger` отозванная цитата отличается только курсивом: владелец видит это
  в вопросе о макете.
- Владелец одобрил макет и витрину, записи стоят в `approvals.md`.

## Этапы

### 1. Макет

- **Steps:**
    1. Получить одобрение макета
       Check: `grep -c '^- \*\*Макет:\*\*' docs/tasks/RT-3916-chat-quote/approvals.md` → = 1
- **Readiness sign:** владелец одобрил кадры.
- **Verified by:** `grep -c '^- \*\*Макет:\*\*' docs/tasks/RT-3916-chat-quote/approvals.md` — 1.

### 2. Код

- **Steps:**
    1. Нарисовать цитату в пузыре и покрыть её тестами
       Check: `bash -c 'grep -q SC-UKV-2174 projects/ui-kit-v2/src/rich-editor/lib/components/chat/rt-chat-quote.spec.ts && pnpm exec nx test @rt-tools/ui-kit-v2 --maxWorkers=2 --testFile=src/rich-editor/lib/components/chat/rt-chat-quote.spec.ts'` → exit 0
    2. Выровнять шапку разговора с шапкой списка и покрыть тестом
       Check: `bash -c 'grep -q SC-UKV-2175 projects/ui-kit-v2/src/rich-editor/lib/components/chat/rt-chat-quote.spec.ts && pnpm exec nx test @rt-tools/ui-kit-v2 --maxWorkers=2 --testFile=src/rich-editor/lib/components/chat/rt-chat-quote.spec.ts'` → exit 0
- **Readiness sign:** тесты сценариев SC-UKV-2170…2175 зелёные.
- **Verified by:** `pnpm exec nx test @rt-tools/ui-kit-v2 --maxWorkers=2 --testFile=src/rich-editor/lib/components/chat/rt-chat-quote.spec.ts` — все тесты зелёные.

### 3. Витрина и совпадение

- **Steps:**
    1. Показать цитаты в обоих видах и обеих темах
       Check: `grep -c 'export const' projects/ui-kit-v2/src/rich-editor/lib/components/chat/stories/chat-quote.stories.ts` → >= 1
    2. Показать список и разговор рядом на 768, 1080 и 1440
       Check: `grep -c 'export const' projects/ui-kit-v2/src/rich-editor/lib/components/chat/stories/chat-header-line.stories.ts` → >= 3
    3. Измерить линии шапок в браузере шесть раз
       Check: `grep -c '^- Линия шапок, ' docs/tasks/RT-3916-chat-quote/approvals.md` → = 6
    4. Сравнить числа витрины с макетом
       Check: `grep -c '^- \*\*Совпадение:\*\*' docs/tasks/RT-3916-chat-quote/approvals.md` → = 1
    5. Получить одобрение витрины
       Check: `grep -c '^- \*\*Витрина:\*\*' docs/tasks/RT-3916-chat-quote/approvals.md` → = 1
- **Readiness sign:** витрина совпадает с макетом N из N, владелец одобрил её.
- **Verified by:** `node tools/check-kit-approval.mjs` — ответ без отказа.

### 4. Тексты

- **Steps:**
    1. Описать поле цитаты и высоту шапки в справке чата
       Check: `grep -c 'chat-message-quote' projects/ui-kit-v2/src/rich-editor/lib/components/chat/CONTEXT.md` → >= 1
- **Readiness sign:** справка называет поле и метку цитаты.
- **Verified by:** `grep -c 'chat-message-quote' projects/ui-kit-v2/src/rich-editor/lib/components/chat/CONTEXT.md` — не меньше 1.

## What this work does not do

- Не подключает цитату у приложения и не снимает его правило для шапок: это работа его дерева.
- Не заполняет цитату в `toRtMessage`: приложение ставит поле на его результат, как и поля перевода.
- Не делает ответ с цитатой из поля ввода и переход к цитируемой реплике.
- Не выпускает кит: выпуск идёт отдельным запуском после слияния.
