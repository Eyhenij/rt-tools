# Plan

**Task:** RT-4034 · **Branch:** RT-4034-epic-main-merge
**Spec:** `docs/specs/ui-kit-v2/icon-single-input/spec.md`
**Behaviour:** changes
**Причина:** ветка эпика отстала от главной на 865 коммитов, и при слиянии совпали номера сценариев и выросли файлы кита — слова владельца «подтяни свжий мейн в эпик»

## Points

- **A:** ветка эпика RT-2863 стоит на `38527d9b3` и не несёт главную с 2 декабря: в ней нет `rt-kbd`, очереди вопросов, шторок выбора и других правок главной.
- **This task reaches:** ветка эпика несёт главную `5401e5af2`; у `rt-kbd` есть вход `glyph`, как у остальных мест значка.
- **Sign:** `git merge-base --is-ancestor 5401e5af2 origin/RT-2863-ui-kit-v2-foundations` → exit 0 после слияния PR; набор перед отправкой зелёный.
- **Milestone G of the epic:** все задачи эпика в главной ветке, кит выпущен.
- **Metric:** нет: ветка эпика отстала от главной.

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | `projects/ui-kit-v2/src/lib/components/form-control/rt-field-start-icon.base.ts:RtFieldStartIconBase` — входы `iconLeft`, `startGlyph` и место `startPlace` значка начала поля; `projects/ui-kit-v2/src/lib/components/aside/rt-aside.model.ts` — типы `TRtAsideSize` и `TRtAsideContentLayout`; `projects/ui-kit-v2/src/rich-editor/lib/components/chat/rt-chat-reply-files.ts:RtChatReplyFiles` — вложения поля ответа: перетаскивание, выбор, снятие; `projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/rt-ai-chat.model.ts:RT_AI_CHAT_PREVIEW_ICONS` — значки превью по умолчанию; `projects/ui-kit-v2/src/lib/components/button/kbd/rt-kbd.component.ts:RtKbdComponent` — вход `glyph` |
| Dependencies | основа значка начала наследует `RtFormControlBase` и берёт `rtIconPlace` из входа значка; четыре поля наследуют основу; компонент чата создаёт `RtChatReplyFiles`, класс вложений не знает компонента; модели никого не импортируют из компонентов |
| Coupling | `projects/ui-kit-v2/src/lib/components/aside/rt-aside.component.ts` outgoing 14 → 16; `projects/ui-kit-v2/src/lib/components/form-control/rt-field-start-icon.base.ts` outgoing 0 → 3; `projects/ui-kit-v2/src/rich-editor/lib/components/chat/rt-chat-reply-files.ts` outgoing 0 → 2; `projects/ui-kit-v2/src/rich-editor/lib/components/chat/rt-chat.component.ts` outgoing 13 → 14; cycles none; imports past the entry none |
| Patterns | Template Method — `projects/ui-kit-v2/src/lib/components/form-control/rt-field-start-icon.base.ts:RtFieldStartIconBase`, один код места значка у четырёх полей; dropped: копия в каждом поле. Pure Fabrication — `projects/ui-kit-v2/src/rich-editor/lib/components/chat/rt-chat-reply-files.ts:RtChatReplyFiles`, вложения ответа отдельной обязанностью, как `RtChatTypingTracker`; dropped: методы в компоненте |
| Terms | новых слов нет: «значок начала», «место значка», «вложения ответа» уже в описаниях кита |
| Input | от приложения: `glyph` у `rt-kbd` — имя кита, имя Material, пустая строка, не задан. new: SC-UKV-2220, `projects/ui-kit-v2/src/lib/components/button/kbd/rt-kbd.component.spec.ts` |
| Bounds | селекторы, входы, выходы и вид компонентов не меняются; старый `icon` у `rt-kbd` рисует до RT-3836; ключи хранения не трогаются |
| Priority | простота чтения над краткостью: файл делится по обязанности, даже если это добавляет файл |
| Budget | `projects/ui-kit-v2/src/lib/components/multiselect/rt-multiselect.component.ts` up to 500; `projects/ui-kit-v2/src/lib/components/aside/rt-aside.component.ts` up to 500; `projects/ui-kit-v2/src/rich-editor/lib/components/chat/rt-chat.component.ts` up to 500; `projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/rt-ai-chat.component.ts` up to 500; `projects/ui-kit-v2/src/lib/components/form-control/rt-field-start-icon.base.ts` up to 40; `projects/ui-kit-v2/src/rich-editor/lib/components/chat/rt-chat-reply-files.ts` up to 70; new code files: 3; new dependencies: 0 |

## Task footprint

| What | Where |
| --- | --- |
| Specs (правится) | `docs/specs/ui-kit-v2/icon-single-input/` |
| Specs (правится) | `docs/specs/ui-kit-v2/toggle-field-state/` |
| Specs (правится) | `docs/specs/ui-kit-v2/shared-models/` |
| Rules | `.claude/skills/spec-driven/` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/` |
| Code (правится) | `projects/ui-kit-v2/src/rich-editor/lib/components/` |
| Plan of the epic (правится) | `docs/plans/ui-kit-v2-foundations.md` |

## What counts as done

- Ветка задачи несёт главную `5401e5af2` и ветку эпика `38527d9b3`.
- `node tools/check-specs.mjs` не находит расхождений.
- Ни один файл кода кита, кроме набора токенов, не длиннее 500 строк.
- `rt-kbd` рисует `glyph` по стратегии значка; `icon` помечен устаревшим.
- Набор перед отправкой зелёный.

## Stages

### 1. Слияние

- **Steps:**
    1. Спека шторки выбора ищет кнопку сброса по `qa-dataid`, а не по классу
       Check: `pnpm exec eslint projects/ui-kit-v2/src/lib/components/select/rt-select-sheet.spec.ts` → exit 0
    2. Коммит слияния ветки эпика
       Check: `git merge-base --is-ancestor 38527d9b3 HEAD && git merge-base --is-ancestor 5401e5af2 HEAD` → exit 0
- **Readiness sign:** слияние в истории ветки.
- **Verified by:** `git rev-parse -q --verify MERGE_HEAD` — exit 1, слияние не висит.

### 2. Номера сценариев

- **Steps:**
    1. 37 номеров эпика перенесены на SC-UKV-2183…2219 в спеках и заголовках тестов
       Check: `node tools/check-specs.mjs` → exit 0
- **Readiness sign:** совпавших номеров нет.
- **Verified by:** `node tools/check-specs.mjs` — exit 0.

### 3. Файлы кита

- **Steps:**
    1. Основа значка начала поля у select, multiselect, autocomplete и input-number
       Check: `wc -l < projects/ui-kit-v2/src/lib/components/multiselect/rt-multiselect.component.ts` → <= 500
    2. Типы aside в файле модели
       Check: `wc -l < projects/ui-kit-v2/src/lib/components/aside/rt-aside.component.ts` → <= 500
    3. Вложения ответа чата в своём классе
       Check: `wc -l < projects/ui-kit-v2/src/rich-editor/lib/components/chat/rt-chat.component.ts` → <= 500
    4. Значки превью чата с ассистентом в модели
       Check: `wc -l < projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/rt-ai-chat.component.ts` → <= 500
- **Readiness sign:** четыре файла не длиннее 500 строк, тесты компонентов зелёные.
- **Verified by:** `pnpm exec jest -c projects/ui-kit-v2/jest.config.ts --maxWorkers=2 multiselect select autocomplete input-number aside chat` — все наборы зелёные.

### 4. Знак клавиши

- **Steps:**
    1. `rt-kbd` получает вход `glyph`, `icon` помечен устаревшим
       Check: `grep -c "SC-UKV-2220" projects/ui-kit-v2/src/lib/components/button/kbd/rt-kbd.component.spec.ts` → >= 1
    2. Журнал кита и план эпика называют 40 старых входов
       Check: `grep -c "rt-kbd" projects/ui-kit-v2/CHANGELOG.md` → >= 2
- **Readiness sign:** `rt-kbd` рисует `glyph`.
- **Verified by:** `pnpm exec jest -c projects/ui-kit-v2/jest.config.ts --maxWorkers=2 rt-kbd` — зелёный.

## What this work does not do

- Не снимает старые входы значка: это RT-3836.
- Не меняет вид компонентов кита: файлы делятся без правки разметки и стилей.
