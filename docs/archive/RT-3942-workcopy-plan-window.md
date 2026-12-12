# RT-3942 — Одобрение плана работает, когда папка задачи лежит только на диске

Задача RT-3942, запись от 2026-12-10. Прежний адрес: `docs/tasks/RT-3942-workcopy-plan-window/`.

## The owner request

> загрузи task flow, назнач этому дереве https://github.com/Eyhenij/rt-tools/issues/3869 , посмотри что уже сделано по этой задаче, влей свежий main в ветку эпика и в рабочие ветки по задачам если они есть в ремоуте и продолжай работу

Прежние слова владельца об этой задаче: 04.12 «Нет, почини сразу»; 05.12 «всю работу нужно
переделывать потому что она выполнена отвратительно» (RT-3956); 08.12 «Отложить RT-3942» — задача идёт
на ветке эпика RT-3869.

## Questions and answers

Вопросов владельцу нет: его слово 10.12 велит продолжать работу эпика.

## Решения разбора

- **Работа продолжается поверх сделанного, а не с нуля** — слово 10.12 позже слова 05.12 и велит
  посмотреть сделанное и продолжать. Упрёки RT-3956 держатся как условие: ни одна проверка не сужается
  ради предела времени. Rejected: стереть ветку эпика и начать заново.
- **Папке в рабочей копии учится одна функция `planTextAt`, а не каждая проверка** — все читатели main идут
  через неё. Rejected: ветвление в окне, чтении, запуске и сверке по отдельности.
- **Правка плана на диске снимает одобрение и в рабочей копии** — так уже решено на main. Прежнее «одобрение
  держится» уходит из соглашения. Rejected: два правила для двух видов дерева.
- **Коллизии номеров решает эпик: номера +500** — SC-AK-2124 → SC-AK-2624 и так далее; номера главной уже
  в её истории. Rejected: номера подряд от следующего свободного — по ним не узнать прежний.
- **Архивные записи с прежними номерами не правятся.**
- **Бинарник охраны входит в задачу** — живую правку на main судит `rt-kit`, а не движок на node; без него план
  в рабочей копии одобрен, а правка всё равно отказана. Rejected: отдельная задача — без неё эта не видна.
- **Слияние main переставлено: первый родитель — вершина ветки эпика** — иначе сверка плана не признаёт его
  слиянием базы.

**Spec:** `docs/specs/agent-kit/tree-profile/task-folder/spec.md`

## What is left unclear

- Ничего.

## Решения по ходу

- **Разбор в рабочей копии после одобрения растёт свободно, замораживаются план и файлы проверок** — так уже
  решено на main для папки в истории; прежний отказ шагу за правку разбора уходит (SC-AK-2123). Affected stage of
  the plan: 2.
- `projects/agent-kit/tests/task-folder-workcopy.test.sh` — отказ от номеров SC-AK-2700…2705: их несёт
  `task-folder-workcopy-window.test.sh`, этот набор идёт примером и держит свои прежние номера.
- `projects/agent-kit/tests/task-folder-workcopy-hooks.test.sh` — отказ от номеров SC-AK-2700…2705: их
  несёт набор окна, этот держит номера хуков.
- `projects/agent-kit/tests/tree-profile.test.sh` — отказ от номеров SC-AK-2700…2705: набор держит номера
  профиля дерева.
- Вне следа правлены `projects/agent-kit/rust/src/sha256.rs`, `guard_rules.rs` и тесты охраны: бинарнику нужен
  отпечаток текста с диска и знание папки этой ветки. `projects/agent-kit/assets/pitfalls/task-flow.2.md`
  укорочен: после слияния с main он перерос предел текста на 24 знака.
- Слияние через `az repos pr update` бинарник теперь относит к `pr_merge`: набор `decide-binary` после слияния
  main сверяет такой вызов. Остальные вызовы `az` в классах бинарника не делаются, как и стоит в плане.
- **Цена:** два круга ревью тремя ролями и правка семи мест после первого; слияние main потребовало свести
  восемь файлов движка и перенести номера 56 сценариев эпика.
- **Отменено:** заморозка разбора в рабочей копии после одобрения — вместо неё заморожены только план и файлы
  проверок.
- Копии пакета ниже пишет раскладка: после слияния main в ветку эпика они отстали от источников, и план
  обещает их равенство одной строкой «остальные копии», а не путями.

### Файлы сверх путей плана

- **Файл добавлен:** `projects/agent-kit/rust/src/sha256.rs` — отпечаток текста плана с диска
- **Файл добавлен:** `projects/agent-kit/rust/src/guard_rules.rs` — охране нужна папка этой ветки
- **Файл добавлен:** `projects/agent-kit/rust/src/guard_rules_tests.rs` — тест той же правки
- **Файл добавлен:** `projects/agent-kit/rust/src/guard_shell_tests.rs` — тест той же правки
- **Файл добавлен:** `projects/agent-kit/assets/pitfalls/task-flow.2.md` — после слияния main текст перерос предел
- **Файл добавлен:** `docs/specs/agent-kit/turn-guards/flow-script/step-mark/implementation.md` — привязка к вынесенному модулю
- **Файл добавлен:** `projects/agent-kit/tests/flow-design.test.sh` — набор сам передаёт чтение папки
- **Файл добавлен:** `docs/GLOSSARY.md` — копия из раскладки
- **Файл добавлен:** `.claude/commands/next-session.md` — копия из раскладки
- **Файл добавлен:** `.claude/commands/night.md` — копия из раскладки
- **Файл добавлен:** `.claude/hooks/epic-over.sh` — копия из раскладки
- **Файл добавлен:** `.claude/hooks/exam-guard.sh` — копия из раскладки
- **Файл добавлен:** `.claude/hooks/facts-flow.sh` — копия из раскладки
- **Файл добавлен:** `.claude/hooks/git-guard-delivery-body.sh` — копия из раскладки
- **Файл добавлен:** `.claude/hooks/git-guard-delivery-conflict.sh` — копия из раскладки
- **Файл добавлен:** `.claude/hooks/git-guard-delivery-draft.sh` — копия из раскладки
- **Файл добавлен:** `.claude/hooks/git-guard-delivery-epic.sh` — копия из раскладки
- **Файл добавлен:** `.claude/hooks/git-guard-delivery-folder.sh` — копия из раскладки
- **Файл добавлен:** `.claude/hooks/git-guard-delivery-identity.sh` — копия из раскладки
- **Файл добавлен:** `.claude/hooks/git-guard-delivery-merge.sh` — копия из раскладки
- **Файл добавлен:** `.claude/hooks/git-guard-delivery-open.sh` — копия из раскладки
- **Файл добавлен:** `.claude/hooks/git-guard-delivery-pipeline.sh` — копия из раскладки
- **Файл добавлен:** `.claude/hooks/git-guard-delivery-rerun.sh` — копия из раскладки
- **Файл добавлен:** `.claude/hooks/git-guard-delivery-task.sh` — копия из раскладки
- **Файл добавлен:** `.claude/hooks/git-guard-delivery.sh` — копия из раскладки
- **Файл добавлен:** `.claude/hooks/git-guard-discard.sh` — копия из раскладки
- **Файл добавлен:** `.claude/hooks/git-guard-push-marks.sh` — копия из раскладки
- **Файл добавлен:** `.claude/hooks/git-guard-push-ready.sh` — копия из раскладки
- **Файл добавлен:** `.claude/hooks/handoff-write.sh` — копия из раскладки
- **Файл добавлен:** `.claude/hooks/metric-marks.sh` — копия из раскладки
- **Файл добавлен:** `.claude/hooks/pr-call.sh` — копия из раскладки
- **Файл добавлен:** `.claude/hooks/role-calls.sh` — копия из раскладки
- **Файл добавлен:** `.claude/hooks/task-context-load.sh` — копия из раскладки
- **Файл добавлен:** `.claude/hooks/task-flow-guard.sh` — копия из раскладки
- **Файл добавлен:** `.claude/hooks/tree-assignment-guard.sh` — копия из раскладки
- **Файл добавлен:** `.claude/hooks/turn-entry-load.sh` — копия из раскладки
- **Файл добавлен:** `.claude/rt-kit/defaults/branch.sh` — копия из раскладки
- **Файл добавлен:** `.claude/rt-kit/defaults/merges.sh` — копия из раскладки
- **Файл добавлен:** `.claude/rt-kit/defaults/project.sh` — копия из раскладки
- **Файл добавлен:** `.claude/rt-kit/defaults/turn-map.md` — копия из раскладки
- **Файл добавлен:** `.claude/skills/autonomous-work-run/SKILL.md` — копия из раскладки
- **Файл добавлен:** `.claude/skills/code-design-choose/SKILL.md` — копия из раскладки
- **Файл добавлен:** `.claude/skills/git-workflow-commit/pitfalls.md` — копия из раскладки
- **Файл добавлен:** `.claude/skills/git-workflow/pitfalls-2.md` — копия из раскладки
- **Файл добавлен:** `.claude/skills/queue-audit-read/SKILL.md` — копия из раскладки
- **Файл добавлен:** `.claude/skills/task-flow-archive/SKILL.md` — копия из раскладки
- **Файл добавлен:** `.claude/skills/task-flow-archive/pitfalls.md` — копия из раскладки
- **Файл добавлен:** `.claude/skills/task-flow-close/pitfalls.md` — копия из раскладки
- **Файл добавлен:** `.claude/skills/task-flow-handoff/pitfalls.md` — копия из раскладки
- **Файл добавлен:** `.claude/skills/task-flow-handover/SKILL.md` — копия из раскладки
- **Файл добавлен:** `.claude/skills/task-flow-plan/SKILL.md` — копия из раскладки
- **Файл добавлен:** `.claude/skills/task-flow-resume/pitfalls.md` — копия из раскладки
- **Файл добавлен:** `.claude/skills/task-flow-start/SKILL.md` — копия из раскладки
- **Файл добавлен:** `.claude/skills/task-flow-start/pitfalls.md` — копия из раскладки
- **Файл добавлен:** `.claude/skills/task-flow/SKILL.md` — копия из раскладки
- **Файл добавлен:** `.claude/skills/task-flow/pitfalls-2.md` — копия из раскладки
- **Файл добавлен:** `.claude/skills/task-flow/pitfalls.md` — копия из раскладки
- **Файл добавлен:** `.claude/skills/turn-conduct/SKILL.md` — копия из раскладки
- **Файл добавлен:** `tools/action-of.mjs` — копия из раскладки
- **Файл добавлен:** `tools/board-folders.mjs` — копия из раскладки
- **Файл добавлен:** `tools/board-task-dirs.mjs` — копия из раскладки
- **Файл добавлен:** `tools/check-coupling.mjs` — копия из раскладки
- **Файл добавлен:** `tools/check-work-steps.mjs` — копия из раскладки
- **Файл добавлен:** `tools/coupling-read.mjs` — копия из раскладки
- **Файл добавлен:** `tools/decision-probes.mjs` — копия из раскладки
- **Файл добавлен:** `tools/decision-table.json` — копия из раскладки
- **Файл добавлен:** `tools/decision-table.mjs` — копия из раскладки
- **Файл добавлен:** `tools/flow-forecast.mjs` — копия из раскладки
- **Файл добавлен:** `tools/flow-profile.mjs` — копия из раскладки
- **Файл добавлен:** `tools/flow-stage.mjs` — копия из раскладки
- **Файл добавлен:** `tools/flow-sync.mjs` — копия из раскладки
- **Файл добавлен:** `tools/flow-verdict.mjs` — копия из раскладки
- **Файл добавлен:** `tools/pr-call.mjs` — копия из раскладки
- **Файл добавлен:** `tools/record-count.mjs` — копия из раскладки
- **Файл добавлен:** `tools/task-flow/flow.js` — копия из раскладки
- **Файл добавлен:** `tools/task-flow/flow.md` — копия из раскладки
- **Файл добавлен:** `tools/task-flow/measure/agreement.mjs` — копия из раскладки
- **Файл добавлен:** `tools/task-flow/measure/ci.mjs` — копия из раскладки
- **Файл добавлен:** `tools/task-flow/measure/epic-text.mjs` — копия из раскладки
- **Файл добавлен:** `tools/task-flow/measure/epic.mjs` — копия из раскладки
- **Файл добавлен:** `tools/task-flow/measure/folder.mjs` — копия из раскладки
- **Файл добавлен:** `tools/task-flow/measure/grill.mjs` — копия из раскладки
- **Файл добавлен:** `tools/task-flow/measure/pr-call.mjs` — копия из раскладки
- **Файл добавлен:** `tools/task-flow/measure/pr.mjs` — копия из раскладки
- **Файл добавлен:** `tools/task-flow/measure/shell-line.mjs` — копия из раскладки
- **Файл добавлен:** `tools/task-flow/measure/task.mjs` — копия из раскладки
- **Файл добавлен:** `tools/task-flow/source/folder-workcopy.mjs` — копия из раскладки
- **Файл добавлен:** `tools/task-flow/source/folder.mjs` — копия из раскладки
- **Файл добавлен:** `tools/task-flow/source/frozen.mjs` — копия из раскладки
- **Файл добавлен:** `tools/task-flow/source/git.mjs` — копия из раскладки
- **Файл добавлен:** `tools/task-flow/source/host-azure.mjs` — копия из раскладки
- **Файл добавлен:** `tools/task-flow/source/host.mjs` — копия из раскладки

## Одобрение плана

«Одобряю план RT-3942»

## Чем подтверждено

- Путь ревью полный, два круга тремя ролями. Первый нашёл три серьёзных места, они исправлены коммитом «после
  первого круга ревью». Второй назначен `review-path.mjs --round-two --serious 3`: серьёзных находок нет,
  правок нет, малые списаны с причиной.
- Сверка итога с планом: `qa-engineer` прочёл дифф целиком, ответ `match`.
- Набор перед отправкой 10.12: зелёный, 49 проверок из 49.

## Оставшийся шаг

- RT-3944: слияние задачи в ветку эпика в дереве с папкой в рабочей копии.
- RT-3923: время прогона наборов пакета.
- Главная ветка ушла вперёд после слияния `c776e4329`: её вливают в ветку эпика перед PR эпика.
- `docs/specs/agent-kit/tree-profile/azure-pr-call/spec.md:69`: ряд «SC-AK-2687 … SC-AK-2190» записан
  наоборот, правится в RT-3944.
- PR эпика в главную ветку и выпуск пакета.
