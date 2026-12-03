# План

**Task:** RT-3894 · **Branch:** RT-3894-ai-queue-kit
**Spec:** `docs/specs/ui-kit-v2/ai-prompt-queue/spec.md`
**Behaviour:** changes

## Точки

- **A:** в ките нет очереди вопросов: вопрос, заданный во время ответа, приложению некуда поставить,
  его нельзя поправить или снять. У вопроса, не дошедшего до ответа, нет строки сбоя. Подзаголовок
  шапки чата на 375 налезает на кнопки. `rt-textarea` не растёт по тексту.
- **Эта задача доводит до:** приложение передаёт полю ввода список вопросов очереди — над полем
  стоит полоса с вопросами, строку можно поправить на месте или снять; под вопросом с ошибкой стоит
  строка сбоя со «Спросить ещё раз»; подзаголовок шапки режется многоточием; `rt-textarea` с
  `grow="content"` растёт от одной строки до шести.
- **Признак:** истории витрины всех состояний кадров `8898:6352`, `8688:96643`, `8906:8508`,
  `8900:4635` и набора `4645:2757` в светлой и тёмной теме и на 375; `node tools/kit-match.mjs
  numbers` печатает N из N на каждый кадр; спеки компонентов зелёные; витрина показана запустившей
  сессии.
- **Milestone G of the epic:** вне эпика — слово владельца «Одобряю, отдавай в кит»; после выпуска
  кита приложение собирает по нему панель с очередью.
- **Metric:** нет: новая возможность кита, не правило.

## Решение

| Part | What is chosen |
| --- | --- |
| Modules | `projects/ui-kit-v2/src/lib/components/ai-prompt-input/queue/rt-ai-prompt-queue.component.ts:RtAiPromptQueueComponent` — рисует полосу очереди и правку одной строки; `projects/ui-kit-v2/src/lib/components/ai-prompt-input/rt-ai-prompt-input.component.ts:RtAiPromptInputComponent` — ставит полосу в рамку и отдаёт её выходы; `projects/ui-kit-v2/src/lib/components/textarea/rt-textarea.component.ts:RtTextareaComponent` — получает режим роста; `projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/rt-ai-chat.component.ts:RtAiChatComponent` — рисует строку сбоя и передаёт очередь полю |
| Dependencies | полоса импортирует `rt-textarea`, `rt-icon-button`, `rt-icon`, кнопку и подписи кита; поле ввода импортирует полосу; чат импортирует поле ввода, как раньше; полоса не знает о чате |
| Coupling | `projects/ui-kit-v2/src/lib/components/ai-prompt-input/` исходящие 6 → 8 (добавятся `textarea`, `icon`); `projects/ui-kit-v2/src/lib/components/textarea/` исходящие 3 → 3; `projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/` исходящие 3 → 3 |
| Patterns | паттерна нет: полоса — обычный дочерний компонент с входом и двумя выходами, правка строки — сигнал с идентификатором правимой строки |
| Terms | очередь — вопросы, заданные во время ответа; полоса очереди — блок над полем; сбой вопроса — строка под пузырём вопроса; слова вводит спек `docs/specs/ui-kit-v2/ai-prompt-queue/spec.md` |
| Input | от человека: Enter во время ответа с непустым текстом — отправка обычным выходом, с пустым — ничего; от приложения: список `{ id, text }` (пустой — полосы нет, длинный текст — многоточие), правка с пустым текстом — отказ сохранить, Esc — отмена; у вопроса `failure` с `retryable` и без. SC-UKV-2108, `projects/ui-kit-v2/src/lib/components/ai-prompt-input/queue/rt-ai-prompt-queue.component.spec.ts` |
| Bounds | старые входы и выходы трёх компонентов не меняются, кроме одного: во время ответа со «Стоп» Enter теперь отправляет текст, так решила запустившая сессия; `grow` по умолчанию `fixed` — вид `rt-textarea` прежний; ключ `aiRetry` переиспользуется, его русская подпись витрины становится «Спросить ещё раз» и у живого ответа; новые ключи подписей только добавляются |
| Priority | совпадение с кадрами важнее краткости кода: макет одобрен, витрина сверяется числами |
| Budget | `projects/ui-kit-v2/src/lib/components/ai-prompt-input/queue/rt-ai-prompt-queue.component.ts` до 170 строк; `projects/ui-kit-v2/src/lib/components/ai-prompt-input/rt-ai-prompt-input.component.ts` плюс 30; `projects/ui-kit-v2/src/lib/components/textarea/rt-textarea.component.ts` плюс 45; `projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/rt-ai-chat.component.ts` плюс 25; new code files: 3; new dependencies: 0 |

## След задачи

| What | Where |
| --- | --- |
| Code (новый) | `projects/ui-kit-v2/src/lib/components/ai-prompt-input/queue/` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/ai-prompt-input/rt-ai-prompt-input.component.ts` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/ai-prompt-input/rt-ai-prompt-input.component.html` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/ai-prompt-input/rt-ai-prompt-input.component.scss` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/ai-prompt-input/rt-ai-prompt-input.model.ts` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/textarea/rt-textarea.component.ts` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/textarea/rt-textarea.component.scss` |
| Code (правится) | `projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/rt-ai-chat.component.ts` |
| Code (правится) | `projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/rt-ai-chat.component.html` |
| Code (правится) | `projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/rt-ai-chat.component.scss` |
| Code (правится) | `projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/rt-ai-chat.model.ts` |
| Code (правится) | `projects/ui-kit-v2/src/lib/i18n/rt-kit-labels.en.ts` |
| Stories (правится) | `projects/ui-kit-v2/.storybook/showcase-labels.ru.ts` |
| Stories (правится) | `projects/ui-kit-v2/src/lib/components/ai-prompt-input/stories/` |
| Stories (правится) | `projects/ui-kit-v2/src/lib/components/textarea/stories/` |
| Stories (правится) | `projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/stories/` |
| Snapshots (правится) | `projects/ui-kit-v2/.storybook/__snapshots__/` |
| Docs (новый) | `docs/specs/ui-kit-v2/ai-prompt-queue/` — `spec.md`, `scenarios.md`, `implementation.md` |
| Docs (правится) | `docs/specs/ui-kit-v2/spec.md` |
| Docs (правится) | `docs/specs/ui-kit-v2/ai-chat/spec.md` |
| Docs (правится) | `docs/specs/ui-kit-v2/ai-chat-interrupted/scenarios.md` |
| Stories (правится) | `projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/stories/ai-chat-interrupted-matrix.stories.ts` |
| Code (правится) | `projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/answer/rt-ai-chat-answer.component.ts` |
| Docs (правится) | `projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/CONTEXT.md` |
| Tests (правится) | `projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/rt-ai-chat.interrupted.spec.ts` |
| Docs (правится) | `docs/specs/ui-kit-v2/scenarios.md` |
| Docs (правится) | `projects/ui-kit-v2/src/lib/components/ai-prompt-input/CONTEXT.md` |
| Docs (правится) | `projects/ui-kit-v2/src/lib/components/textarea/CONTEXT.md` |

## Что считается сделанным

- Четыре правки есть в коде и в историях витрины, светлая и тёмная тема, 375.
- Числа слоёв каждого кадра и его истории совпадают N из N — это «совпадение 100 %» по правилу
  `kit-approval`; наложение снимка на экспорт кадра той же ширины снято на каждое состояние, его доля
  расхождения записана в ход: текст Figma и браузер растрируют по-разному, поэтому доля
  показывается, а не служит порогом.
- Новые подписи есть в английском наборе кита и в русском наборе витрины.
- Типы, линт и тесты кита зелёные.
- Витрина, числа и рамки наложения показаны запустившей сессии.

## Этапы

### 1. Рост поля по тексту

- **Steps:**
    1. `rt-textarea` получает вход `grow`: `content` — высота от одной строки до шести, без уголка
       Check: `grep -c "grow" projects/ui-kit-v2/src/lib/components/textarea/rt-textarea.component.ts` → >= 2
- **Readiness sign:** спека поля проходит.
- **Verified by:** `pnpm exec nx test @rt-tools/ui-kit-v2 --testFile=projects/ui-kit-v2/src/lib/components/textarea/rt-textarea.component.spec.ts` → exit 0

### 2. Шапка и сбой вопроса в чате

- **Steps:**
    1. Подзаголовок шапки режется многоточием; у вопроса строка сбоя и выход `questionRetry`
       Check: `grep -c "questionRetry" projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/rt-ai-chat.component.ts` → >= 1
- **Readiness sign:** спеки чата проходят.
- **Verified by:** `pnpm exec nx test @rt-tools/ui-kit-v2 --testFile=projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat` → exit 0

### 3. Очередь вопросов

- **Steps:**
    1. Полоса очереди с правкой строки на месте, поле ввода и чат передают её вход и выходы
       Check: `set -o pipefail; cat projects/ui-kit-v2/src/lib/components/ai-prompt-input/rt-ai-prompt-input.component.ts projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/rt-ai-chat.component.ts | grep -c "queueEdit"` → >= 2
    2. Во время ответа со «Стоп» Enter с непустым текстом отправляет его обычным выходом и очищает поле
       Check: `grep -c "rtPromptCanQueue" projects/ui-kit-v2/src/lib/components/ai-prompt-input/rt-ai-prompt-input.component.ts` → >= 1
    3. Русская подпись `aiRetry` витрины — «Спросить ещё раз», и у повтора живого ответа тоже
       Check: `grep -c "aiRetry: 'Спросить ещё раз'" projects/ui-kit-v2/.storybook/showcase-labels.ru.ts` → = 1
    4. Старый текст «Спросить снова» убран из историй, спек и описаний чата
       Check: `grep -rq "Спросить снова" projects/ui-kit-v2/src docs/specs/ui-kit-v2` → exit 1
    5. Спек чата говорит, что `send` приходит и во время ответа, и приложение ставит такой вопрос в очередь
       Check: `grep -c "during a running answer" docs/specs/ui-kit-v2/ai-chat/spec.md` → >= 1
- **Readiness sign:** спека полосы проходит.
- **Verified by:** `pnpm exec nx test @rt-tools/ui-kit-v2 --testFile=projects/ui-kit-v2/src/lib/components/ai-prompt-input` → exit 0

### 4. Истории, наложение, тексты

- **Steps:**
    1. Истории всех состояний кадров в обеих темах и на 375; числа каждого кадра совпадают, строка сверки на кадр в ходе
       Check: `grep -c "^- Сверка кадра" docs/tasks/RT-3894-ai-queue-kit/progress.md` → >= 5
    2. Привязки спека подобласти и `CONTEXT.md` компонентов описывают новые входы
       Check: `grep -c "queue" projects/ui-kit-v2/src/lib/components/ai-prompt-input/CONTEXT.md` → >= 1
    3. Наложение снимка каждой истории на экспорт кадра той же ширины снято `kit-match.mjs overlay`, доля расхождения записана в ход строкой на состояние
       Check: `grep -c "^- Наложение" docs/tasks/RT-3894-ai-queue-kit/progress.md` → >= 12
    4. Строка «Макет» с обеими ссылками записана в `~/.claude/kit-approvals/RT-3894-ai-queue-kit.md` и в `approvals.md` задачи
       Check: `set -o pipefail; cat docs/tasks/RT-3894-ai-queue-kit/approvals.md ~/.claude/kit-approvals/RT-3894-ai-queue-kit.md | grep "Макет:" | grep "8898-6352" | grep -c "8900-4635"` → = 2
    5. Типы, линт и тесты кита зелёные, прогон `nx run-many -t lint typecheck test -p @rt-tools/ui-kit-v2` записан в ход
       Check: `grep -c "^- Типы, линт, тесты: зелёные" docs/tasks/RT-3894-ai-queue-kit/progress.md` → >= 1
    6. Витрина, числа и рамки наложения показаны запустившей сессии, ответ записан в ход
       Check: `grep -c "^- Показ:" docs/tasks/RT-3894-ai-queue-kit/progress.md` → >= 1
- **Readiness sign:** проверка спеков без расхождений.
- **Verified by:** `node tools/check-specs.mjs` → exit 0

## Чего эта работа не делает

- Пуш, PR и выпуск кита — после слова запустившей сессии и строки «Витрина» со словом владельца в
  `approvals.md`: её пишет следующий шаг после показа, проверка выпуска без неё откажет.
- Панель приложения с очередью — работа приложения после выпуска кита.
