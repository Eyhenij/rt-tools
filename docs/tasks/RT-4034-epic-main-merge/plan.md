# Plan

**Task:** RT-4034 · **Branch:** RT-4034-epic-main-merge
**Spec:** `docs/specs/ui-kit-v2/spec.md`
**Behaviour:** changes
**Причина:** ветка эпика отстала от главной на 865 коммитов, и при слиянии совпали номера сценариев и выросли файлы кита — слова владельца «подтяни свжий мейн в эпик»

## Points

- **A:** ветка эпика RT-2863 стоит на `38527d9b3` и не несёт главную со 2 декабря: в ней нет `rt-kbd`, очереди вопросов, шторок выбора и других правок главной.
- **This task reaches:** ветка эпика несёт главную `5401e5af2`; у `rt-kbd` есть вход `glyph`, как у остальных мест значка.
- **Sign:** `git merge-base --is-ancestor 5401e5af2 origin/RT-2863-ui-kit-v2-foundations` → exit 0 после слияния PR; набор перед отправкой зелёный.
- **Milestone G of the epic:** все задачи эпика в главной ветке, кит выпущен.
- **Metric:** нет: ветка эпика отстала от главной.

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | `projects/ui-kit-v2/src/lib/components/aside/rt-aside.model.ts` — типы `TRtAsideSize` и `TRtAsideContentLayout`; `projects/ui-kit-v2/src/rich-editor/lib/components/chat/rt-chat-reply-files.ts:RtChatReplyFiles` — вложения поля ответа: перетаскивание, выбор, снятие; `projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/rt-ai-chat.model.ts:RT_AI_CHAT_PREVIEW_ICONS` — значки превью по умолчанию; `projects/ui-kit-v2/src/lib/components/multiselect/rt-multiselect-toggles.logic.ts:rtMultiselectRowCheck` — отметка строки по отмеченным значениям; `projects/ui-kit-v2/src/lib/components/button/kbd/rt-kbd.component.ts:RtKbdComponent` — вход `glyph` |
| Dependencies | компонент aside импортирует свою модель, модель не импортирует ничего; компонент чата создаёт `RtChatReplyFiles`, класс вложений не знает компонента; логика переключателей мультивыбора берёт `rtTreeBranchState` из `core`, как уже берёт `rtTreeFind` |
| Coupling | `projects/ui-kit-v2/src/lib/components/aside/rt-aside.component.ts` outgoing 14 → 15; `projects/ui-kit-v2/src/rich-editor/lib/components/chat/rt-chat-reply-files.ts` outgoing 0 → 2; `projects/ui-kit-v2/src/rich-editor/lib/components/chat/rt-chat.component.ts` outgoing 13 → 14; cycles none; imports past the entry none |
| Patterns | Pure Fabrication — `projects/ui-kit-v2/src/rich-editor/lib/components/chat/rt-chat-reply-files.ts:RtChatReplyFiles`, вложения ответа отдельной обязанностью, как `RtChatTypingTracker`; dropped: методы в компоненте. Information Expert — `projects/ui-kit-v2/src/lib/components/multiselect/rt-multiselect-toggles.logic.ts:rtMultiselectRowCheck`, решение об отметке строки там, где уже живут решения переключателей; dropped: приватный метод компонента |
| Terms | новых слов нет: «место значка», «вложения ответа», «значки превью» уже в описаниях кита |
| Input | от приложения: `glyph` у `rt-kbd` — имя кита, имя Material, пустая строка, не задан. new: SC-UKV-2220, `projects/ui-kit-v2/src/lib/components/button/kbd/rt-kbd.component.spec.ts` |
| Bounds | селекторы, выходы и вид компонентов не меняются; входы не меняются, кроме нового `glyph` у `rt-kbd`; старый `icon` у `rt-kbd` рисует до RT-3836; ключи хранения не трогаются |
| Priority | простота чтения над краткостью: файл делится по обязанности, даже если это добавляет файл |
| Budget | `projects/ui-kit-v2/src/lib/components/multiselect/rt-multiselect.component.ts` up to 500; `projects/ui-kit-v2/src/lib/components/aside/rt-aside.component.ts` up to 500; `projects/ui-kit-v2/src/rich-editor/lib/components/chat/rt-chat.component.ts` up to 500; `projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/rt-ai-chat.component.ts` up to 500; `projects/ui-kit-v2/src/lib/components/aside/rt-aside.model.ts` up to 30; `projects/ui-kit-v2/src/rich-editor/lib/components/chat/rt-chat-reply-files.ts` up to 70; new code files: 2; new dependencies: 0 |

## Task footprint

| What | Where |
| --- | --- |
| Specs (правится) | `docs/specs/ui-kit-v2/icon-single-input/` |
| Specs (правится) | `docs/specs/ui-kit-v2/toggle-field-state/` |
| Specs (правится) | `docs/specs/ui-kit-v2/shared-models/` |
| Rules | `.claude/skills/spec-driven/` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/` |
| Code (правится) | `projects/ui-kit-v2/src/rich-editor/lib/components/` |
| Kit log (правится) | `projects/ui-kit-v2/CHANGELOG.md` |
| Thresholds (правится) | `tools/kit-weight-threshold.json` |
| Thresholds (правится) | `tools/ngdoctor-threshold.json` |
| Plan of the epic (правится) | `docs/plans/ui-kit-v2-foundations.md` |

## What counts as done

- Ветка задачи несёт главную `5401e5af2` и ветку эпика `38527d9b3`.
- `node tools/check-specs.mjs` не находит расхождений.
- Ни один файл кода кита, кроме набора токенов, не длиннее 500 строк.
- `rt-kbd` рисует `glyph` по стратегии значка; `icon` помечен устаревшим.
- Пороги веса кита и проверки Angular пересчитаны.
- Набор перед отправкой зелёный.

## Stages

### 1. Слияние

- **Steps:**
    1. Спека шторки выбора ищет кнопку сброса по `qa-dataid`, а не по классу
       Check: `grep -q 'rt-popover-sheet \[qa-dataid="multiselect-sheet-reset"\]' projects/ui-kit-v2/src/lib/components/select/rt-select-sheet.spec.ts` → exit 1
    2. Типы aside в файле модели
       Check: `grep -c "TRtAsideSize" projects/ui-kit-v2/src/lib/components/aside/rt-aside.model.ts` → >= 1
    3. Вложения ответа чата в своём классе
       Check: `grep -c "class RtChatReplyFiles" projects/ui-kit-v2/src/rich-editor/lib/components/chat/rt-chat-reply-files.ts` → >= 1
    4. Значки превью чата с ассистентом в модели
       Check: `grep -c "RT_AI_CHAT_PREVIEW_ICONS" projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/rt-ai-chat.model.ts` → >= 1
    5. Отметка строки мультивыбора в логике переключателей
       Check: `grep -c "rtMultiselectRowCheck" projects/ui-kit-v2/src/lib/components/multiselect/rt-multiselect-toggles.logic.ts` → >= 1
    6. Коммит слияния ветки эпика
       Check: `git merge-base --is-ancestor 38527d9b3 HEAD && git merge-base --is-ancestor 5401e5af2 HEAD` → exit 0
- **Readiness sign:** слияние в истории ветки, четыре файла не длиннее 500 строк.
- **Verified by:** `pnpm exec eslint projects/ui-kit-v2/src/lib/components/aside/rt-aside.component.ts projects/ui-kit-v2/src/lib/components/multiselect/rt-multiselect.component.ts projects/ui-kit-v2/src/rich-editor/lib/components/chat/rt-chat.component.ts projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/rt-ai-chat.component.ts projects/ui-kit-v2/src/lib/components/select/rt-select-sheet.spec.ts` — exit 0; `pnpm exec jest -c projects/ui-kit-v2/jest.config.ts --maxWorkers=2 multiselect select aside chat` — все наборы зелёные.

### 2. Номера сценариев

- **Steps:**
    1. 37 номеров эпика перенесены на SC-UKV-2183…2219 в спеках и заголовках тестов
       Check: `grep -rlq "SC-UKV-2219" docs/specs/ui-kit-v2` → exit 0
- **Readiness sign:** совпавших номеров нет.
- **Verified by:** `node tools/check-specs.mjs` — exit 0.

### 3. Знак клавиши

- **Steps:**
    1. `rt-kbd` получает вход `glyph`
       Check: `grep -c "SC-UKV-2220" projects/ui-kit-v2/src/lib/components/button/kbd/rt-kbd.component.spec.ts` → >= 1
    2. `icon` у `rt-kbd` помечен устаревшим
       Check: `grep -c "@deprecated" projects/ui-kit-v2/src/lib/components/button/kbd/rt-kbd.component.ts` → >= 1
    3. Журнал кита называет `rt-kbd` в таблице «старый вход → новый»
       Check: `grep -c "rt-kbd.*glyph" projects/ui-kit-v2/CHANGELOG.md` → >= 1
    4. План эпика называет 40 старых входов для RT-3836
       Check: `grep -c "40 старых входов" docs/plans/ui-kit-v2-foundations.md` → >= 2
- **Readiness sign:** `rt-kbd` рисует `glyph`.
- **Verified by:** `pnpm exec jest -c projects/ui-kit-v2/jest.config.ts --maxWorkers=2 rt-kbd` — зелёный.

### 4. Пороги

- **Steps:**
    1. Порог веса кита пересчитан
       Check: `git diff --quiet 5401e5af2 -- tools/kit-weight-threshold.json` → exit 1
    2. Порог проверки Angular пересчитан
       Check: `git diff --quiet 5401e5af2 -- tools/ngdoctor-threshold.json` → exit 1
- **Readiness sign:** обе проверки сходятся с деревом.
- **Verified by:** `pnpm run check:kit-weight` и `pnpm run check:ngdoctor` — exit 0.

## What this work does not do

- Не снимает старые входы значка: это RT-3836.
- Не меняет вид компонентов кита: файлы делятся без правки разметки и стилей.
