# Ход

## Где стоим

- **State:** `этап-идёт`
- **Stage:** 1 of 4 — рост поля по тексту
- **Done:** задача, ветка, разбор, спек подобласти, план одобрен владельцем «Одобряю (Recommended)»,
  отметка одобрения записана
- **Next step:** вход `grow` у `rt-textarea`
- **PR:** not open yet

## Steps

- [x] 1.1 `rt-textarea` получает вход `grow`: `content` — высота от одной строки до шести, без уголка
- [x] 2.1 Подзаголовок шапки режется многоточием; у вопроса строка сбоя и выход `questionRetry`
- [x] 3.1 Полоса очереди с правкой строки на месте, поле ввода и чат передают её вход и выходы
- [x] 3.2 Во время ответа со «Стоп» Enter с непустым текстом отправляет его обычным выходом и очищает поле
- [x] 3.3 Русская подпись `aiRetry` витрины — «Спросить ещё раз», и у повтора живого ответа тоже
- [x] 3.4 Старый текст «Спросить снова» убран из историй, спек и описаний чата
- [x] 3.5 Спек чата говорит, что `send` приходит и во время ответа, и приложение ставит такой вопрос в очередь
- [x] 4.1 Истории всех состояний кадров в обеих темах и на 375; числа каждого кадра совпадают, строка сверки на кадр в ходе
- [x] 4.2 Привязки спека подобласти и `CONTEXT.md` компонентов описывают новые входы
- [x] 4.3 Наложение снимка каждой истории на экспорт кадра той же ширины снято `kit-match.mjs overlay`, доля расхождения записана в ход строкой на состояние
- [x] 4.4 Строка «Макет» с обеими ссылками записана в `~/.claude/kit-approvals/RT-3894-ai-queue-kit.md` и в `approvals.md` задачи
- [x] 4.5 Типы, линт и тесты кита зелёные, прогон `nx run-many -t lint typecheck test -p @rt-tools/ui-kit-v2` записан в ход
- [x] 4.6 Витрина, числа и рамки наложения показаны запустившей сессии, ответ записан в ход

## Decisions along the way

- **Копия названа `rt-ai-queue-kit`, строка назначения записана** — проверка ветки отказала: копия
  числилась за закрытым эпиком RT-3778. Affected stage of the plan: нет.
- **Значок повтора вопроса — `sync`, не `refresh`** — так в утверждённом кадре `8906:8508` и у
  повтора живого ответа. Affected stage of the plan: 2.
- **Значок часов — `text/primary`** — так в кадрах; поручение называло `text/muted`, запустившая
  сессия признала это ошибкой. Affected stage of the plan: 4.
- **Строка сбоя — свой компонент `rt-ai-chat-failure`** — шаблон чата вышел за предел сложности 25.
  Affected stage of the plan: 2.
- **Бюджет файлов — превышение:** новых файлов кода 10 при бюджете 3. Компонент кита — три файла,
  а не один: полоса очереди — 3, строка сбоя — 3, функция строк бесед — 1, обёртки историй — 3.
  Affected stage of the plan: 2, 3, 4.
- **Строка сбоя — превышение следа:** `projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/failure/rt-ai-chat-failure.component.ts`
  вынесена из шаблона чата, который вышел за предел сложности 25.
- **Строки бесед — превышение следа:** `projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/rt-ai-chat-thread-rows.util.ts`
  вынесена из файла чата, который вышел за предел 500 строк.
- **Истории очереди — превышение следа:** `projects/ui-kit-v2/src/lib/components/ai-prompt-input/stories/ai-prompt-queue-matrix.stories.ts`
  и `projects/ui-kit-v2/src/lib/components/ai-prompt-input/stories/component/test-ai-prompt-queue-matrix.component.ts`
  — новый файл историй, след называл только папку историй.
- **Истории сбоя — превышение следа:** `projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/stories/ai-chat-question-failure.stories.ts`
  и `projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/stories/component/test-ai-chat-question-failure.component.ts`
  — новый файл историй, след называл только папку историй.
- **Сценарий SC-UKV-2108 — отказ от набора полосы:** `projects/ui-kit-v2/src/lib/components/ai-prompt-input/queue/rt-ai-prompt-queue.component.spec.ts`
  его не несёт: полосу в рамку ставит поле ввода, и сценарий проверяет его набор.
- **Связи — превышение, числа по проверке.** Каждый модуль импортирует только кит и свою модель:
  - `projects/ui-kit-v2/src/lib/components/ai-prompt-input/queue/rt-ai-prompt-queue.component.ts` исходящие 0 → 8 — превышение: новый модуль, импорты кнопки, значков, поля, подсказки и подписей кита.
  - `projects/ui-kit-v2/src/lib/components/ai-prompt-input/rt-ai-prompt-input.component.ts` исходящие 7 → 8 — превышение: импорт полосы очереди.
  - `projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/failure/rt-ai-chat-failure.component.ts` исходящие 0 → 3 — превышение: новый модуль, кит, БЭМ и модель чата.
  - `projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/rt-ai-chat-thread-rows.util.ts` исходящие 0 → 2 — превышение: вынесенная функция, кит и модель чата.
  - `projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/rt-ai-chat.component.ts` исходящие 9 → 11 — превышение: строка сбоя и строки бесед вынесены в свои файлы.
  - `projects/ui-kit-v2/src/lib/components/ai-prompt-input/` исходящие 6 → 9 — превышение: кроме `textarea` и `icon` полоса берёт подсказку `tooltip` для обрезанного вопроса.
- **Не сделано здесь:** «+» в поле чата из кадра (чат не передаёт полю `attachments`) и чёрный
  глиф значка с заливкой на корне файла внутри `rtButton` — расхождения были до задачи.

## Sessions

### 2026-12-03

- Задача RT-3894 заведена вне эпика, ветка `RT-3894-ai-queue-kit` от `origin/main`.
- Сняты числа кадров `8898:6352` (полоса, строка, правка), `8900:4635` (шапка, строка сбоя),
  набора `4645:2757` (`Grow=content`: от 35 до 130 без рамки).
- План прочли роли трижды, находки внесены; одобрен владельцем, `plan-red` — 13 шагов красные.
- Код этапов 1–3 — `78456c6e5`; истории, строка сбоя своим компонентом — `0a8f3101b`; значок часов
  `text/primary` по слову запустившей сессии — `e07e1227b`.
- Сверка кадра `8898:6408` (очередь, пример 2): 30 из 30 чисел.
- Сверка кадра `8911:7572` (правка вопроса): 31 из 31 числа.
- Сверка кадра `8906:8653` (сбой с повтором, 420): 22 из 22 чисел.
- Сверка кадра `8906:9039` (сбой на телефоне 375, шапка с многоточием): 13 из 13 чисел.
- Сверка кадра `4645:2757` (`Grow`: content sm, md, lg, fixed md): 5 из 5 чисел.
- Наложение `queue-one` (`8898:6356`): 3,93 % пикселей — края букв.
- Наложение `queue-three` (`8898:6408`): 3,87 %.
- Наложение `queue-phone` (`8898:6470`, 343): 6,26 %.
- Наложение `queue-edit` (`8911:7572`): 5,55 % — края букв и полпикселя шапки 22,5 против 23.
- Наложение `queue-dark-three` (`8898:6645`): 4,16 %.
- Наложение `queue-dark-edit` (`8911:7775`): 5,85 %.
- Наложение `chat-retry` (`8906:8653`, блок вопроса): 2,76 %.
- Наложение `chat-final` (`8906:8780`, блок вопроса): 2,90 %.
- Наложение `chat-dark` (`8906:8912`, блок вопроса): 1,73 %.
- Наложение `chat-phone` (`8906:9039`, блок вопроса): 2,79 %.
- Наложение `textarea-content` (`8918:7297`): 0,72 %.
- Наложение `textarea-fixed` (`4645:2747`): 0,90 %.
- Типы, линт, тесты: зелёные — `nx run-many -t lint typecheck test -p @rt-tools/ui-kit-v2`: 480
  наборов, 4863 теста. Контракт скруглений отказал полосе со скруглением через `calc`: полосу
  теперь обрезает рамка поля (`overflow: clip` при очереди), эталоны очереди прежние, 5 из 5.
- Показ: витрина, числа и кадры наложения отданы запустившей сессии; владелец смотрел витрину
  в своём Chrome и ответил в окне вопроса «Одобряю, выпускай кит».
- Эталоны снимков сняты для 10 историй; `Phone` очереди не снимается — касание образ не воспроизводит.

## Handover of the session

Put together by a hook before the compaction of the context (auto).

**Working tree:** /Users/eyhenij/WebstormProjects/rt-tools/.claude/worktrees/laughing-hodgkin-882d65
**Branch:** RT-3894-ai-queue-kit

### Where we stand at the minute of the compaction

- **State:** `этап-идёт`
- **Stage:** 1 of 4 — рост поля по тексту
- **Next step:** вход `grow` у `rt-textarea`
- **PR:** not open yet

The progress in full — `docs/tasks/RT-3894-ai-queue-kit/progress.md`; the plan lies next to it.

### Uncommitted

```
 M ../../../../../../../.claude/rt-kit/assignments.md
M  ../../../../../../../docs/specs/ui-kit-v2/ai-chat-interrupted/scenarios.md
M  ../../../../../../../docs/specs/ui-kit-v2/ai-chat/spec.md
M  ../../../../../../../docs/tasks/RT-3894-ai-queue-kit/progress.md
M  ../../../../../.storybook/showcase-labels.ru.ts
A  ../../../../lib/components/ai-prompt-input/queue/rt-ai-prompt-queue.component.html
A  ../../../../lib/components/ai-prompt-input/queue/rt-ai-prompt-queue.component.scss
A  ../../../../lib/components/ai-prompt-input/queue/rt-ai-prompt-queue.component.spec.ts
A  ../../../../lib/components/ai-prompt-input/queue/rt-ai-prompt-queue.component.ts
M  ../../../../lib/components/ai-prompt-input/rt-ai-prompt-input.component.html
M  ../../../../lib/components/ai-prompt-input/rt-ai-prompt-input.component.scss
M  ../../../../lib/components/ai-prompt-input/rt-ai-prompt-input.component.spec.ts
M  ../../../../lib/components/ai-prompt-input/rt-ai-prompt-input.component.ts
M  ../../../../lib/components/ai-prompt-input/rt-ai-prompt-input.model.ts
M  ../../../../lib/components/textarea/rt-textarea.component.html
M  ../../../../lib/components/textarea/rt-textarea.component.scss
M  ../../../../lib/components/textarea/rt-textarea.component.spec.ts
M  ../../../../lib/components/textarea/rt-textarea.component.ts
M  ../../../../lib/i18n/rt-kit-labels.en.ts
M  CONTEXT.md
```

### Commits over the main branch

```
556f70d74 docs(rt:ui-kit-v2): ход задачи очереди вопросов повторяет шаги плана (RT-3894)
7626e6e3a docs(rt:ui-kit-v2): план очереди вопросов поля ассистента (RT-3894)
565a82cfd docs(rt:ui-kit-v2): разбор и спек очереди вопросов поля ассистента (RT-3894)
```

Written by a hook before the compaction of the context. Everything standing here is checked
against the tree: a handover retells what was written and describes the minute it was put together.
