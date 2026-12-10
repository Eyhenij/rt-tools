# Progress

## Where we stand

- **State:** `этапы-кончились`
- **Stage:** 4 of 4 — все шаги сделаны
- **Done:** все девять шагов; наборы пакета зелёные, последний красный `decide-binary` исправлен
- **Next step:** полный набор проверок, разбор папки, PR в ветку эпика
- **PR:** not open yet

## Steps

- [x] 1.1 Две стороны движка собраны в одну
- [x] 1.2 Дерево с папкой в истории работает как на main
- [x] 2.1 Отметка, шаги и разбор папки держатся на плане с диска
- [x] 2.2 Окно о плане на диске встаёт после чтения ролями и красного запуска
- [x] 2.3 Ветка вида `<type>/<KEY>-<n>` проходит сценарий целиком
- [x] 3.1 Бинарник читает базу, форму ветки и папку задачи из профиля
- [x] 3.2 Хуки пропускают и отказывают по папке в рабочей копии
- [x] 4.1 Установленные копии пакета равны источникам
- [x] 4.2 Номера сценариев эпика свободны от номеров главной

## Decisions along the way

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

## Sessions

### 2026-12-10

- Слияние main в ветку эпика, пробное сведение движка в отдельной копии: из 10 красных наборов четыре
  названы причинами этой задачи.
- Живая проверка: набор окна 21 проверка, набор папки 85, набор хуков 94 — без провалов; сверка бинарника с
  движком на node — 0 расхождений из 1028 вызовов; тесты бинарника 185 без провалов.
- Первый круг ревью, три роли. Исправлено: проверка перед отправкой читает журнал с диска; строку о добавленном
  файле держит коммит, когда папки уже нет; охрана судит отметку шага рукой по одобренному плану; ветка
  `RT-7-Fix` снова даёт свой ключ; запасной ответ без порта git убран; лишний вывод имён из `flow-step.mjs` убран;
  подставка для наборов ушла из `design.mjs` в сами наборы.
  Списано: `cwd` у вызовов git (хуки идут из корня), правило «последний коммит плана» в трёх местах (у ветки из
  списка прежних оно своё), снятая проверка строк замены (её не звал никто, замену судит `plan-revised`).
- Второй круг ревью, три роли: серьёзных находок нет, правок нет. Списано: ключ ветки не той формы в дереве
  `type/key-number` (такую ветку дерево не заводит); формы `az`, которых нет в классах бинарника (их отказывают
  хуки сдачи, план их не обещал); второе чтение диффа после снятия папки (ход повторяется, неверного пропуска нет);
  снятие пути следа текстом коммита без папки (так же судит замер следа).
