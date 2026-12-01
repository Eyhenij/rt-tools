# Plan

**Task:** RT-3800 · **Branch:** RT-3800-ai-chat-readonly-input
**Draft:** `docs/specs/ui-kit-v2/proposed/ai-chat-readonly/spec.md`
**Behaviour:** changes

After it is written this file is not edited. A stage revision goes to `progress.md` as a decision
along the way.

## Points

- **A:** приложению нечем убрать из `rt-ai-chat` поле сообщения, «Новую беседу», оценку ответа,
  «спросить снова» и удаление беседы.
- **This task reaches:** с входом `readonly` на панели нет поля сообщения, «Новой беседы», оценки
  ответа, «спросить снова», удаления беседы и готовых вопросов; пустая беседа пишет «No messages
  yet.». Лента, ход работы, копирование, загрузка, список бесед и ошибка с повтором на месте.
- **Sign:** тест `rt-ai-chat.readonly.spec.ts` проходит; шаги истории режима в живой витрине не
  находят пишущих кнопок; числа историй совпадают с кадрами Figma (`node tools/kit-match.mjs
  numbers`), владелец одобрил макет и витрину — строки «Макет» и «Витрина» в `approvals.md`.
- **Milestone G of the epic:** `npm view @rt-tools/ui-kit-v2 versions --json` показывает минорную
  версию выше 0.55.1; в этом пакете после `npm pack` команда `awk '/^export declare class
  RtAiChatComponent \{/,/^}/' package/types/rt-tools-ui-kit-v2-rich-editor.d.ts | grep -c
  '"alias": "readonly"'` отвечает 1.
- **Metric:** нет: новый режим компонента кита, не правка правила или проверки.

## Decision

| Part         | What is chosen |
| ------------ | -------------- |
| Modules      | `projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/rt-ai-chat.component.ts:readonly` — вход режима: что рисует панель и куда идёт фокус; `projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/answer/rt-ai-chat-answer.component.ts:readonly` — что остаётся в строке действий ответа; `projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/thread-actions/rt-ai-chat-thread-actions.component.ts:RtAiChatThreadActionsComponent` — действия строки беседы: меню или кнопка удаления; `projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/stories/component/test-ai-chat-readonly-matrix.component.ts:TestRtAiChatReadonlyMatrixComponent` — обёртка состояний режима в витрине; `projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/stories/ai-chat-readonly-matrix.stories.ts:States` — истории режима |
| Dependencies | чат импортирует ответ и `thread-actions`; `thread-actions` берёт меню, кнопку и подписи из публичного входа кита и не импортирует чат; наружу из `rich-editor` он не отдаётся |
| Coupling     | `projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/rt-ai-chat.component.ts` исходящие 7 → 8; `projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/answer/rt-ai-chat-answer.component.ts` исходящие 7 → 7; `projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/thread-actions/` исходящие 1 |
| Patterns     | Single Responsibility — `projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/thread-actions/rt-ai-chat-thread-actions.component.ts:RtAiChatThreadActionsComponent`: действия строки беседы — своя обязанность, а шаблон чата на пределе ветвлений 25 из 25. Вынос ветки `threadMenu` освобождает одно ветвление, и им шаблон действий не отдаётся списку, когда рисовать нечего: `readonly` без `threadMenu`. Отброшено: пустой компонент внутри отданного шаблона — список всё равно нарисует подложку поверх времени беседы |
| Terms        | «read-only chat», «writing control», «row actions» — определены в договорённости `ai-chat-readonly`; подпись пустой беседы — готовая `chatEmptyThread` |
| Input        | вход `readonly`: не задан, `false`, атрибут без значения, `true`, смена на живой панели; лента пустая с готовыми вопросами и со своими текстами приложения, загружающаяся, с дописанным ответом и оценкой, при выключенном копировании и с блоками без текста, с прерванным ответом с текстом и пустым, пишущимся, с ошибкой с повтором; подпись под полем и над полем; крестик выключен и бесед нет; список бесед на месте ленты и колонкой, с `threadMenu` и без него. Сценарии SC-UKV-2040…2050, `projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/rt-ai-chat.readonly.spec.ts` |
| Bounds       | без `readonly` вид и поведение прежние; в разметке строки беседы у всех появляется один элемент `rt-ai-chat-thread-actions` с `display: contents` — селектор приложения с прямым потомком действий строки перестанет совпадать; ни один вход и выход не удаляется и не переименуется; `rt-thread-list`, `rt-chat`, `rt-ai-prompt-input`, `rt-empty-state` и набор подписей кита не меняются; своё, что рисует приложение (вложения, отрисовщики блоков), чат не прячет |
| Priority     | ни одной пишущей кнопки у читателя важнее краткости кода |
| Budget       | `projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/rt-ai-chat.component.ts` до 500; `rt-ai-chat.component.html` плюс 15; `rt-ai-chat.component.scss` плюс 14; `rt-ai-chat-answer.component.ts` плюс 22; `rt-ai-chat-answer.component.html` плюс 2; `rt-ai-chat-thread-actions.component.ts` до 70; новых файлов кода: 4, новых зависимостей: 0 |

## Task footprint

| What             | Where                                                             |
| ---------------- | ----------------------------------------------------------------- |
| Specs (правится) | `docs/specs/ui-kit-v2/proposed/ai-chat-readonly/`                 |
| Specs (правится) | `docs/specs/ui-kit-v2/ai-chat-readonly/`                          |
| Specs (правится) | `docs/specs/ui-kit-v2/ai-chat/`                                   |
| Specs (правится) | `docs/specs/ui-kit-v2/ai-chat-interrupted/`                       |
| Plans (правится) | `docs/plans/ai-chat-readonly.md`                                  |
| Laws             | `docs/constitution/mockups.md`                                    |
| Rules            | `.claude/skills/kit-approval/`                                    |
| Code (правится)  | `projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/`      |
| Code (правится)  | `projects/ui-kit-v2/.storybook/__snapshots__/`                    |

## What counts as done

- С `readonly` на панели нет ни одной пишущей кнопки, кроме «Ask again» ошибки; строки действий без
  кнопок не рисуются, у беседы без меню нет и подложки действий.
- Пустая беседа в режиме чтения пишет «No messages yet.», тексты приложения его заменяют.
- Лента, ход работы, копирование, загрузка, ссылки, источники и подпись под полем работают как без
  режима; без `readonly` панель прежняя.
- Фокус в режиме чтения идёт на «Conversations», а не в отсутствующее поле.
- Истории режима совпадают с кадрами по числам и показаны наложением, владелец одобрил макет и
  витрину, договорённость влита в описание.

## Stages

### 1. Кадры в Figma и одобрение макета

- **Steps:**
    1. В наборе вариантов AI Chat добавлен вариант `State=readonly`, в разделе «Доработки по задачам» нарисованы кадры режима: пустая, загрузка, разговор, прерванный, пишущийся, ошибка, список бесед с меню и без, колонка бесед, без крестика и бесед с подписью над полем; ссылки на вариант и каждый кадр записаны в `approvals.md`
       Check: `set -o pipefail; grep -oE 'node-id=[0-9]+-[0-9]+' docs/tasks/RT-3800-ai-chat-readonly-input/approvals.md | sort -u | wc -l` → >= 11
    2. Владелец одобрил макет
       Check: `grep -c '^- \*\*Макет:\*\*' docs/tasks/RT-3800-ai-chat-readonly-input/approvals.md` → = 1
- **Readiness sign:** кадры одобрены, строка «Макет» стоит в `approvals.md`.
- **Verified by:** `grep -c '^- \*\*Макет:\*\*' docs/tasks/RT-3800-ai-chat-readonly-input/approvals.md` — ответ 1.

### 2. Вход `readonly` и части чата

- **Steps:**
    1. Чат получает вход `readonly`, не рисует готовые вопросы, пустая беседа пишет подпись `chatEmptyThread`
       Check: `grep -c 'public readonly readonly:' projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/rt-ai-chat.component.ts` → = 1
       Check: `grep -c 'chatEmptyThread' projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/rt-ai-chat.component.ts` → >= 1
    2. Поле сообщения и «Новая беседа» не рисуются; в режиме чтения содержимое обеих шапок не ниже кнопки, заданный приложением токен высоты по-прежнему задаёт всю высоту; подпись без поля стоит с нижним отступом
       Check: `grep -c 'readonly() ? null' projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/rt-ai-chat.component.html` → >= 3
       Check: `grep -c 'rt-control-height-sm' projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/rt-ai-chat.component.scss` → >= 1
    3. Действия строки беседы вынесены в `rt-ai-chat-thread-actions`; в режиме чтения меню держит один «Copy ID», без меню шаблон действий списку не отдаётся
       Check: `grep -c 'rt-ai-chat-thread-actions' projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/rt-ai-chat.component.html` → >= 1
       Check: `grep -c '@if (hasRowActions())' projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/rt-ai-chat.component.html` → = 1
    4. Ответ в режиме чтения не рисует оценку и «спросить снова», пустую строку действий тоже
       Check: `grep -c 'public readonly readonly:' projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/answer/rt-ai-chat-answer.component.ts` → = 1
    5. Фокус после списка бесед в режиме чтения идёт на «Conversations», `focusComposer()` ничего не делает
       Check: `grep -c '#focusAfterThreads' projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/rt-ai-chat.component.ts` → >= 3
    6. Тесты сценариев SC-UKV-2040…2049 проходят вместе с прежними тестами чата, линтер кита зелёный
       Check: `set -o pipefail; grep -oE 'SC-UKV-204[0-9]' projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/rt-ai-chat.readonly.spec.ts | sort -u | wc -l` → = 10
       Check: `pnpm exec nx test @rt-tools/ui-kit-v2 --maxWorkers=2 --passWithNoTests=false --testFile=src/rich-editor/lib/components/ai-chat` → exit 0
       Check: `pnpm exec nx lint @rt-tools/ui-kit-v2` → exit 0
- **Readiness sign:** тесты чата и линтер кита проходят.
- **Verified by:** `pnpm exec nx test @rt-tools/ui-kit-v2 --maxWorkers=2 --passWithNoTests=false --testFile=src/rich-editor/lib/components/ai-chat && pnpm exec nx lint @rt-tools/ui-kit-v2` — exit 0.

### 3. Витрина и второе одобрение

- **Steps:**
    1. Истории режима показывают все состояния кадров, их шаги проверяют, что пишущих кнопок нет; у `Playground` чата есть переключатель `readonly`
       Check: `grep -cE '<rt-ai-chat( |$)' projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/stories/component/test-ai-chat-readonly-matrix.component.html` → >= 10
       Check: `grep -c 'play:' projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/stories/ai-chat-readonly-matrix.stories.ts` → >= 1
       Check: `grep -c '\[readonly\]' projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/stories/component/test-ai-chat.component.html` → >= 1
       Check: `grep -c 'readonly:' projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/stories/ai-chat.stories.ts` → >= 1
    2. Эталоны новых историй сняты после просмотра, снимки затронутых историй совпадают
       Check: `set -o pipefail; ls projects/ui-kit-v2/.storybook/__snapshots__ | grep -c '^organisms-chat-aichatreadonly--'` → >= 1
       Check: `node tools/visual-gate.mjs ui-kit-v2 --affected origin/RT-3799-ai-chat-readonly` → exit 0
    3. Числа кадров и тех же элементов витрины совпадают, наложения построены, число записано
       Check: `grep -c '^- \*\*Совпадение:\*\*' docs/tasks/RT-3800-ai-chat-readonly-input/approvals.md` → = 1
    4. Владелец одобрил витрину по наложению на кадры
       Check: `grep -c '^- \*\*Витрина:\*\*' docs/tasks/RT-3800-ai-chat-readonly-input/approvals.md` → = 1
- **Readiness sign:** витрина совпадает с кадрами и одобрена.
- **Verified by:** `grep -c '^- \*\*Витрина:\*\*' docs/tasks/RT-3800-ai-chat-readonly-input/approvals.md` — ответ 1.

### 4. Тексты и пороги

- **Steps:**
    1. Договорённость влита в `docs/specs/ui-kit-v2/ai-chat-readonly/`; правила чата о пустом экране и готовых вопросах, оценке, фокусе и удалении беседы и правила прерванного ответа о действии и оценке называют исключение режима чтения
       Check: `test ! -e docs/specs/ui-kit-v2/proposed/ai-chat-readonly -a -s docs/specs/ui-kit-v2/ai-chat-readonly/scenarios.md` → exit 0
       Check: `grep -c 'read-only' docs/specs/ui-kit-v2/ai-chat/spec.md` → >= 4
       Check: `grep -c 'read-only' docs/specs/ui-kit-v2/ai-chat-interrupted/spec.md` → >= 2
       Check: `node tools/check-specs.mjs` → exit 0
    2. `CONTEXT.md` и страница витрины называют вход `readonly` и фокус в режиме чтения; вес кита, счёт Angular Doctor и лишние выгрузки сверены
       Check: `grep -c 'readonly' projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/CONTEXT.md` → >= 2
       Check: `grep -c 'readonly' projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/Overview.mdx` → >= 1
       Check: `node tools/verify-ui-kit-v2-docs.cjs` → exit 0
       Check: `pnpm run check:kit-weight` → exit 0
       Check: `pnpm run check:ngdoctor` → exit 0
       Check: `pnpm run check:unused` → exit 0
- **Readiness sign:** тексты называют режим, черновика договорённости нет, пороги сверены.
- **Verified by:** `node tools/check-specs.mjs && node tools/check-doc-paths.mjs && pnpm run check:kit-weight` — exit 0.

## What this work does not do

- Выпуск пакета — задача RT-3801 того же эпика, после слияния эпика в главную ветку.
- Права доступа: кто читает и кто пишет, решает приложение.
- Изменения `rt-thread-list`, `rt-chat` и `rt-ai-prompt-input`.
