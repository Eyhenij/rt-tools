# Progress

## Where we stand

- **State:** `этапы-кончились`
- **Stage:** 1 of 1 — Слияние, закончен
- **Done:** главная `293acb51e` влита в вершину эпика `eb6145de0` (`fff4ef6cd`); конфликт журнала кита разрешён строками обеих сторон; план эпика называет RT-4068 и RT-4078
- **Next step:** круг ревью, набор перед отправкой, разбор папки, PR в ветку эпика
- **PR:** not open yet

## Steps

- [x] 1.1 Ветка эпика влита в ветку задачи
- [x] 1.2 Конфликт журнала кита разрешён строками обеих сторон
- [x] 1.3 План эпика отмечает RT-4068 влитой

## Decisions along the way

- **Журнал кита: раздел `Unreleased` эпика стоит выше раздела `0.60.0` главной** — выпуск собирает `Unreleased` сверху, версии идут вниз по убыванию; обе стороны совпадают со своими источниками построчно. Affected stage of the plan: 1.
- **Коммит слияния пересобран с вершиной эпика первым родителем** — сторож ветки требует основу с вершиной главной, и ветка взята от главной; проверка следа плана считает основой слияние, первый родитель которого — вершина эпика. Дерево то же. Affected stage of the plan: 1.
- **Отказ от снятия записи архива `docs/archive/RT-2882-specs-by-qa-dataid.md` и двух чужих записей в этот день** — очистка называет три записи на сроке, `check-archive-age` ещё зелёный; запись RT-2882 держит одобрения кита задачи эпика, их читает `check-kit-approval`. Affected stage of the plan: 1.
- **Отказ от отдельной правки `projects/ui-kit-v2/CHANGELOG.md` после слияния** — журнал разрешён в самом коммите слияния `fff4ef6cd`, он и есть основа сравнения следа; вторая правка поверх ничего не добавила бы. Affected stage of the plan: 1.
- **Таблица входов набора `.claude/rt-kit/push-inputs.json` перезаписана командой `node tools/push-inputs.mjs record`, вне следа плана** — после слияния главная и эпик принесли проверкам новые читаемые файлы (`.dockerignore`, файлы пакета правил), и шаг `push-inputs.mjs verify` набора покраснел; файл порождён командой, руками не правлен. Affected stage of the plan: 1.
- **Файл добавлен:** `.claude/rt-kit/push-inputs.json` — таблица входов набора устарела после слияния главной и перезаписана командой `node tools/push-inputs.mjs record`

- **Цена:** вторая задача слияния за сутки: главная ушла на 66 коммитов после RT-4068; три роли прочитали план дважды.
- **Отменено:** нет

## Sessions

### 2026-12-09

- Карточка #4078 создана командой `task:new` и связана с эпиком как подзадача; доска проектов её не приняла: у gh нет права `project`; в «In progress» поставлена через Chrome.
- Живая проверка: журнал кита — главная часть совпадает с `origin/main` построчно, часть эпика — с `origin/RT-2863-ui-kit-v2-foundations`; маркеров конфликта 0; `prettier --check` зелёный. `node tools/check-doc-paths.mjs` — «documents checked 1436, no divergences»; `node tools/check-kit-approval.mjs` — «no visible kit edit without approvals».
- Шаги 1.1–1.3 отмечены `step` движка, все совпали.
- Первый круг ревью: `qa-engineer`, `goal-critic`, `product-strategist` — находок к правке нет. В текст PR приняты: строку RT-4078 в плане эпика отмечает «влита» следующая задача эпика; выпуск ставит раздел новой версии над всем журналом и не разбирает `[Unreleased]` — это до выпуска эпика, вне этой задачи.

## Handover of the session

Put together by a hook before the compaction of the context (auto).

**Working tree:** /Users/olgakhutornaya/WebstormProjects/rt-tools
**Branch:** RT-4078-epic-main-merge-3

### Where we stand at the minute of the compaction

- **State:** `этапы-кончились`
- **Stage:** 1 of 1 — Слияние, закончен
- **Next step:** круг ревью, набор перед отправкой, разбор папки, PR в ветку эпика
- **PR:** not open yet

The progress in full — `docs/tasks/RT-4078-epic-main-merge-3/progress.md`; the plan lies next to it.

### Uncommitted

```
none
```

### Commits over the main branch

```
37018ae8b docs(rt:ui-kit-v2): первый круг ревью второго слияния без находок к правке (RT-4078)
3c0b6ad2d docs(rt:ui-kit-v2): ход второго слияния — живая проверка, решения, цена (RT-4078)
c9d633842 docs(rt:ui-kit-v2): шаги второго слияния отмечены (RT-4078)
bd37c33ea docs(rt:ui-kit-v2): план эпика отмечает RT-4068 влитой и называет RT-4078 (RT-4078)
901a8b053 docs(rt:ui-kit-v2): план второго слияния одобрен (RT-4078)
7de625e60 docs(rt:ui-kit-v2): план второго слияния по чтению ролей (RT-4078)
74989fa7d docs(rt:ui-kit-v2): разбор и план второго слияния главной в эпик (RT-4078)
fff4ef6cd Merge remote-tracking branch 'origin/main' into RT-4078-epic-main-merge-3
eb6145de0 [RT-4068] Свежая главная влита в эпик RT-2863 перед его PR (#4069)
a86ec8236 docs(rt:ui-kit-v2): папка слияния главной разобрана в запись архива (RT-4068)
… and 153 more
```

Written by a hook before the compaction of the context. Everything standing here is checked
against the tree: a handover retells what was written and describes the minute it was put together.
