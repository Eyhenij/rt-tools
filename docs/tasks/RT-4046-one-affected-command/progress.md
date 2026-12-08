# Progress

## Where we stand

Rewritten by every session, not appended to.

- **State:** `этапы-кончились`
- **Stage:** 3 of 3 — все 27 шагов совпали
- **Done:** этап 1 — `tools/test-affected.mjs`, сценарий 11 ok; этап 2 — браузер в целях, выбор сценариев пакета по файлу `assets/`, 18 ok, на паре `997bfa3d0^1..997bfa3d0` — 164 из 203; этап 3 — набор называет одну строку `pnpm run test:affected`, CI — один шаг «Affected», `check-push-gate` 31/22/9
- **Next step:** живая проверка `test:affected` на правке текста и на правке одной истории кита, затем первый круг ревью
- **PR:** not open yet

## Steps

- `[x]` done · `[>]` going on right now · `[ ]` not begun

- [x] 1.1 Тексты отбрасываются: правка только текстов не даёт ни одной задачи
- [x] 1.2 Код кита поднимает лёгкие и тяжёлые цели
- [x] 1.3 Схема поднимает проверку миграций
- [x] 1.4 Правка обвязки и проверок дерева не поднимает тяжёлых целей
- [x] 1.5 Правка корневого `package.json` не поднимает тяжёлых целей, а сценарии дерева поднимает
- [x] 1.6 Тяжёлые цели идут в постоянном порядке
- [x] 1.7 Каждый вызов тяжёлой цели идёт по одной задаче за раз
- [x] 1.8 База, которую копия не читает, — отказ с кодом 1 и словами
- [x] 1.9 Команда `test:affected` в `package.json`, прежняя `check:affected` уходит в неё
- [x] 1.10 Сценарий команды зелёный
- [x] 2.1 Цели `visual` и `e2e` входа ставят браузер сами
- [x] 2.2 Выбор сценариев пакета на паре `997bfa3d0^1..997bfa3d0` берёт часть, а не все
- [x] 2.3 Общая настройка проверок берёт сценарии через проверки, которые её называют
- [x] 2.4 Текст правил пакета берёт сценарии, читающие `assets/rules`
- [x] 2.5 Путь `assets/`, который не называет ни один сценарий, не берёт ни одного
- [x] 2.6 Прогон сценариев пакета на ответе `none` не берёт ни одного
- [x] 2.7 Сценарий выбора сценариев пакета зелёный и знает ответ `none`
- [x] 3.1 Набор перед отправкой печатает одну строку `test:affected` и ни одной тяжёлой, `nx affected`, стилей и сценариев дерева
- [x] 3.2 CI зовёт ту же команду одним шагом, признака `docs_only` нет
- [x] 3.3 Шаг CI настройки Docker без демона предупреждает, а не падает
- [x] 3.4 Сверка набора с CI зелёная и называет шаг «Affected»
- [x] 3.5 Сценарий тяжёлых шагов набора дерева знает строку `test:affected` и зелёный
- [x] 3.6 Сценарий набора пакета по предмету правки знает строку `test:affected` и зелёный
- [x] 3.7 Отметка строки переживает коммит папки задачи
- [x] 3.8 Строка тяжёлая для набора, и карта правил зовёт на неё правило стенда
- [x] 3.9 Тексты правил и спеки называют одну команду
- [x] 3.10 Отступления этой задачи записаны в план эпика

## Decisions along the way

- **Общий файл сценариев пакета (`tests/*.sh`, кроме `run.sh`, `lib.sh`, `select-suites.sh`) берёт сценарии, которые его называют** — правка обвязки 997bfa3d0 несла `tests/plan-proof-lib.sh`, и без этого шаг 2.2 отвечал «все». Спек `docs/specs/agent-kit/push-gate-ahead/` (SC-AK-1352) правится вместе с выбором. Affected stage of the plan: 2.
- **Превышение бюджета `.claude/rt-kit/project.sh`: минус 68 строк при бюджете минус 20** — вместе со строками ушла длинная история выбора тяжёлых шагов по предмету: её место заняла одна строка команды. Affected stage of the plan: 3.
- **`.claude/rt-kit/project-texts.sh` теряет `rt_push_texts_only` и `rt_push_text_path`, минус 40 строк** — их звал только `rt_push_checks`; тексты отбрасывает `tools/test-affected.mjs:codePaths`. Affected stage of the plan: 3.
- **Шаг CI «Migrations against a clean database» уходит в шаг «Affected»** — проверка миграций — цель `message-bus:schema-drift`, `prisma/schema-drift.sh` сам задаёт свой `DATABASE_URL`. Affected stage of the plan: 3.
- **Спеки `docs/specs/agent-kit/checks/` (SC-AK-569) и компаньон `.claude/skills/testing/implementation.md` правятся вне следа плана** — они называли выбор по предмету, `rt_admin_e2e_step` и шаг «E2E admin»; сценарий `tree-push-checks.test.sh` судит теперь одну строку команды при любом составе правки. Affected stage of the plan: 3.

## Sessions

### 2026-12-08

- Ветка задачи взята от ветки эпика на c919e2c26, карточка #4046 переведена в «In progress».
- План прошёл четыре версии; qa-engineer и product-strategist — `PLAN-REVIEW 2736a4a6… ok`, владелец одобрил.

## Handover of the session

Put together by a hook before the compaction of the context (auto).

**Working tree:** /Users/eyhenij/WebstormProjects/rt-tools
**Branch:** RT-4046-one-affected-command

### Where we stand at the minute of the compaction

- **State:** `договорённость-записана`
- **Stage:** 0 of 0 — план не написан
- **Next step:** разбор, затем план
- **PR:** not open yet

The progress in full — `docs/tasks/RT-4046-one-affected-command/progress.md`; the plan lies next to it.

### Uncommitted

```
none
```

### Commits over the main branch

```
65cc13e21 docs(rt:message-bus): план задачи RT-4046 — признаки по второму чтению ролей
acda8e8b1 docs(rt:message-bus): план задачи RT-4046 по замечаниям ролей
d62902bb1 docs(rt:message-bus): план задачи RT-4046 — одна команда test:affected
72dd86c6c docs(rt:message-bus): разбор задачи RT-4046 — одна команда test:affected
c919e2c26 [RT-4045] Тяжёлые проверки стали целями nx своих проектов (#4055)
de51481d0 docs(rt:message-bus): папка задачи RT-4045 разобрана в запись архива
c399aa398 docs(rt:message-bus): цена и отменённое RT-4045 в ходе работы
2b2d53302 test(rt:message-bus): сценарий набора по предмету правки знает цель образов и новые пути снимков (RT-4045)
60c058138 style(rt:message-bus): строка выбора историй уложена форматтером после переноса (RT-4045)
457b2a83d build(rt:message-bus): проекты образов, стенда входа и снимков — не приложения Angular (RT-4045)
… and 18 more
```

Written by a hook before the compaction of the context. Everything standing here is checked
against the tree: a handover retells what was written and describes the minute it was put together.
