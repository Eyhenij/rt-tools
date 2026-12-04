# План

**Task:** RT-3918 · **Branch:** RT-3918-ai-chat-no-access
**Spec:** `docs/specs/ui-kit-v2/ai-chat-unavailable/`
**Behaviour:** changes

## Точки

- **A:** у `rt-ai-chat` два режима: обычный и «только чтение». Приложение, у сотрудника которого
  сняли право на ассистента, оставляет поле сообщения: вопрос уходит и получает отказ.
- **Эта задача доводит до:** приложение задаёт текст причины входом, и панель рисует состояние
  «нет доступа» по одобренному кадру — без поля, без «+», без метки, с плашкой `warning`.
  Сотрудник увидит это после выпуска кита и правки приложения — их делает запустившая сессия.
- **Признак:** истории `Organisms/Chat/AiChatUnavailable` — светлая, тёмная, телефон 375 —
  совпадают с кадрами `8906:8780`, `8989:4083`, `8989:4473` и вариантом `8989:575` числами N из N,
  наложение каждой пары показано; спеки кита зелёные; PR открыт.
- **Milestone G of the epic:** вне эпика — разбор дал одну задачу.
- **Metric:** нет: новое состояние компонента, не правка правила.

## Решение

| Part | What is chosen |
| --- | --- |
| Modules | `projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/rt-ai-chat.component.ts:unavailableNotice` — вход текста причины; `projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/rt-ai-chat.component.ts:locked` — одно правило «писать нельзя» для поля, «+» и фокуса; `projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/rt-ai-chat.component.ts:readonlySign` — метка и плашка режима чтения только без причины; `projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/rt-ai-chat.component.html:unavailableNoticeField` — плашка на месте поля |
| Dependencies | чат берёт `pinToBottomDeferred` из `projects/ui-kit-v2/src/rich-editor/lib/components/chat/rt-chat-thread.logic.ts`, откуда уже берёт `nextAtBottom`; новых импортов нет; кит не импортирует приложение |
| Coupling | `projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/rt-ai-chat.component.ts` исходящие 11 → 11; циклов нет; импортов мимо входа новых нет |
| Patterns | паттерна нет: вход и вычисляемое значение, как у режима `readonly`; отвергнуто: вход режима с перечнем значений — второй режим нёс бы текст отдельным входом |
| Terms | недоступный чат — `rt-ai-chat` с непустым `unavailableNotice`; слово вводит спек `docs/specs/ui-kit-v2/ai-chat-unavailable/` |
| Input | от приложения: текст причины («Нет доступа к ассистенту…»), пустая строка и строка из пробелов — состояния нет; вместе с `readonly` — метки нет, плашка одна, `warning`. SC-UKV-2162, SC-UKV-2163, SC-UKV-2164, SC-UKV-2165, `projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/rt-ai-chat.unavailable.spec.ts` |
| Bounds | входы и выходы чата не меняются и не переименовываются; чат без входа рисуется как прежде; режим `readonly` без причины рисуется как прежде; пустой экран не меняется — кадра для него нет; подписей кита не прибавляется |
| Priority | простота: состояние — одна строка входа, правило «писать нельзя» в одном вычисляемом значении |
| Budget | `projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/rt-ai-chat.component.ts` до 500 строк; `projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/rt-ai-chat.component.html` плюс 15; new code files: 3; new dependencies: 0 |

## След задачи

| What | Where |
| --- | --- |
| Specs (правится) | `docs/specs/ui-kit-v2/ai-chat-unavailable/` |
| Specs | `docs/specs/ui-kit-v2/ai-chat-readonly/` |
| Rules | `.claude/skills/kit-approval/` |
| Code (правится) | `projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/rt-ai-chat.component.ts` |
| Code (правится) | `projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/rt-ai-chat.component.html` |
| Code (правится) | `projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/rt-ai-chat.component.scss` |
| Code (правится) | `projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/rt-ai-chat.unavailable.spec.ts` |
| Code (правится) | `projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/stories/ai-chat-unavailable.stories.ts` |
| Code (правится) | `projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/stories/component/test-ai-chat-unavailable.component.ts` |
| Code (правится) | `projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/stories/component/test-ai-chat-unavailable.component.html` |
| Docs (правится) | `projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/Overview.mdx` |
| Docs (правится) | `projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/CONTEXT.md` |

## Что считается сделанным

- Чат с непустым `unavailableNotice` не рисует поле сообщения, «+» в шапке и над колонкой бесед,
  метку «Только чтение», подпись под полем и строку сбоя под вопросом; на месте поля стоит
  `rt-message` `warning` с текстом входа и якорем `ai-chat-unavailable-notice`.
- Копирование и оценка ответа, «развернуть», «история», «закрыть» остаются.
- Три истории совпадают с тремя кадрами и вариантом числами N из N, наложения показаны; одобрения
  записаны; тесты и сборка кита зелёные; PR открыт, кит не выпущен.

## Этапы

### 1. Вход и спека компонента

- **Steps:**
    1. Подтягивание ленты к низу через общий `pinToBottomDeferred` вместо своего метода
       Check: `grep -c '#pinToBottomDeferred' projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/rt-ai-chat.component.ts || true` → = 0
    2. Вход `unavailableNotice`, правила `locked` и `readonlySign`, плашка в шаблоне чата
       Check: `grep -c 'unavailableNotice' projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/rt-ai-chat.component.ts` → >= 1
    3. Спека `rt-ai-chat.unavailable.spec.ts` по сценариям SC-UKV-2162–2165
       Check: `test -f projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/rt-ai-chat.unavailable.spec.ts && pnpm exec nx test @rt-tools/ui-kit-v2 --testFile=rt-ai-chat.unavailable` → exit 0
- **Readiness sign:** спеки чата зелёные, файл компонента не длиннее 500 строк, спек подраздела связан с кодом.
- **Verified by:** `node tools/check-specs.mjs` — выход 0.

### 2. Витрина и сверка

- **Steps:**
    1. Истории `AiChatUnavailable`: светлая, тёмная, телефон 375
       Check: `test -f projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/stories/ai-chat-unavailable.stories.ts && pnpm exec nx lint @rt-tools/ui-kit-v2` → exit 0
    2. Таблица входов в `Overview.mdx` и края в `CONTEXT.md`
       Check: `grep -c 'unavailableNotice' projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/Overview.mdx` → >= 1
    3. Замер слоёв кадров `8906:8780`, `8989:4083`, `8989:4473`, `8989:575` и стилей историй в файлы сверки
       Check: `test -s /private/tmp/claude-501/s/618442231747/scratchpad/figma.json && test -s /private/tmp/claude-501/s/618442231747/scratchpad/showcase.json` → exit 0
    4. Сверка чисел историй с кадрами и вариантом
       Check: `node tools/kit-match.mjs numbers /private/tmp/claude-501/s/618442231747/scratchpad/figma.json /private/tmp/claude-501/s/618442231747/scratchpad/showcase.json` → exit 0
    5. Наложение каждой истории на свой кадр
       Check: `node tools/kit-match.mjs overlay /private/tmp/claude-501/s/618442231747/scratchpad/light.figma.png /private/tmp/claude-501/s/618442231747/scratchpad/light.showcase.png /private/tmp/claude-501/s/618442231747/scratchpad/light.diff.png` → exit 0
- **Readiness sign:** числа сходятся N из N, наложения и витрина показаны, одобрения записаны.
- **Verified by:** `pnpm exec nx test @rt-tools/ui-kit-v2` — выход 0.

### 3. Сборка и PR

- **Steps:**
    1. Сборка кита
       Check: `set -o pipefail; pnpm run build:ui-kit-v2 >/dev/null && grep -rl 'unavailableNotice' dist/ui-kit-v2 | wc -l` → >= 1
    2. Ревью диффа и набор перед отправкой
       Check: `node tools/check-kit-approval.mjs >/dev/null && grep -c 'Витрина:' docs/tasks/RT-3918-ai-chat-no-access/approvals.md` → >= 1
- **Readiness sign:** набор зелёный, PR в main открыт черновиком с задачей RT-3918.
- **Verified by:** `node tools/check-specs.mjs` — выход 0.

## Чего эта работа не делает

- Удаление беседы в списке бесед и пустой экран не трогает: кадры их не рисуют.
- Выпуск кита — после слияния, его делает запустившая сессия.
