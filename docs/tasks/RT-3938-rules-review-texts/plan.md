# План

**Задача:** RT-3938 · **Ветка:** RT-3938-rules-review-texts
**Behaviour:** unchanged — тексты правил пакета и дерева, отказ двух инструментов и снятие цвета в наборах; приложения не трогаются (карточка #3938)
**Причина:** шестнадцать мест, где промах уже стоил лишних кругов на RT-3915, RT-3926, RT-3934 и RT-3914, не сказаны там, где исполнитель их грузит на этом шаге: ни в правиле, ни в отказе команды — карточка #3938

## Точки

- **A:** ни одно из 16 мест карточки #3938 не сказано: поиск их фраз по дереву 06.12 дал 0 у каждого. На
  RT-3915 и RT-3926 они стоили трёх лишних показов плана и откатов разбора папки, на RT-3914 — четырёх
  пересмотров плана из пяти.
- **Эта задача доводит до:** каждое место сказано в правиле, роли или отказе команды, которые исполнитель
  грузит на этом шаге. Отказ разбора папки называет, чем написать «Цена», а не только что её нет.
- **Признак:** проверки шагов ниже — у каждого места своя проверка по каждому файлу; `pnpm run
  agent-kit:check` сходится; `node tools/check-file-size.mjs` — «longer than the limit 0»; наборы пакета зелёные.
- **Веха G эпика:** выпуск пакета с законом и механизмами эпика RT-3913; эта задача — точка B5 плана эпика,
  тексты пакета входят в выпуск.
- **Мера:** лишние показы плана, пересмотры и откаты разбора папки по этим причинам — вниз, цель ноль; база 3
  (RT-3915 и RT-3926, 04.12) и 4 (RT-3914). Гипотеза до строки 9 плана эпика: счёт по PR задач эпика после
  выпуска (`pnpm run owner:pr`) с разметкой причин вручную.

## Решение

| Part | What is chosen |
| --- | --- |
| Modules | `tools/archive-record-text.mjs:recordOf` — отказ о пункте «Цена» и «Отменено» называет, что пункт говорится буквой или цифрой, и называет «по плану» и «нет»; `projects/agent-kit/assets/checks/check-specs.mjs:references` — отказ о ссылке теста на несуществующий сценарий называет выдуманный номер пятью цифрами; `.claude/rt-kit/gate-map.sh:skill_for` — наборы пакета получают свою ветку выше ветки ресурсов и ведут к `agent-kit-source` и `testing`; `projects/agent-kit/tests/run.sh` — снимает `FORCE_COLOR` и ставит `NO_COLOR=1` для всех наборов |
| Dependencies | связи не меняются: правятся строки отказа, ветка карты и окружение запуска; `checks-board-real.test.sh` и `plan-claims.test.sh` берут окружение из `run.sh` |
| Coupling | `tools/archive-record-text.mjs` исходящие 0 → 0; `projects/agent-kit/assets/checks/check-specs.mjs` исходящие 6 → 6; `projects/agent-kit/tests/run.sh` исходящие 1 → 1; `projects/agent-kit/tests/checks-board-real.test.sh` исходящие 3 → 3; `projects/agent-kit/tests/plan-claims.test.sh` исходящие 3 → 3; `tools/tests/gate-map-loop.test.sh` исходящие 2 → 2; `tools/tests/archive-record-refusals.sh` исходящие 0 → 0 |
| Patterns | no pattern: правятся строки текста и одна ветка `case`, решения о структуре нет |
| Terms | новых слов нет: «Цена», «Отменено», «снятие» уже стоят в правилах хода задачи |
| Input | пункт прогресса «Цена: —» — отказ, который называет «по плану», `tools/tests/archive-record-refusals.sh`; путь `projects/agent-kit/tests/run.sh` в карте гейта — `testing` и `agent-kit-source`, `tools/tests/gate-map-loop.test.sh`. no number: инструменты дерева без спеки сценариев |
| Bounds | что разбор папки принимает и отклоняет, не меняется — меняются только слова отказа; наборы пакета остаются зелёными; предел длины прозы 24000 не поднимается, `git-workflow.2.*.md` не растут |
| Priority | простота над полнотой: каждое место — фраза там, где её грузят, без нового механизма |
| Budget | `tools/archive-record-text.mjs` плюс 2; `projects/agent-kit/assets/checks/check-specs.mjs` плюс 2; `projects/agent-kit/tests/run.sh` плюс 4; `projects/agent-kit/tests/checks-board-real.test.sh` плюс 0; `projects/agent-kit/tests/plan-claims.test.sh` плюс 0; `.claude/rt-kit/gate-map.sh` плюс 8; `tools/tests/gate-map-loop.test.sh` плюс 4; `tools/tests/archive-record-refusals.sh` плюс 4; `projects/agent-kit/assets/pitfalls/task-flow-plan.md` до 6000 знаков; new code files: 0; new dependencies: 0 |

## Task footprint

| What              | Where |
| ----------------- | ----- |
| Code (правится)   | `projects/agent-kit/assets/pitfalls/task-flow-plan.md`, `projects/agent-kit/assets/pitfalls/task-flow-start.md`, `projects/agent-kit/assets/pitfalls/task-flow-resume.md`, `projects/agent-kit/assets/pitfalls/testing.md`, `projects/agent-kit/assets/rules/git-workflow-push.github.md`, `projects/agent-kit/assets/rules/git-workflow-push.gitlab.md`, `projects/agent-kit/assets/rules/git-workflow-push.azure.md`, `projects/agent-kit/assets/rules/epic-flow.md`, `projects/agent-kit/assets/patterns/spec-driven-rule.md`, `projects/agent-kit/assets/agents/qa-engineer.md`, `projects/agent-kit/assets/agents/product-strategist.md`, `projects/agent-kit/assets/checks/check-specs.mjs`, `projects/agent-kit/tests/run.sh`, `projects/agent-kit/tests/checks-board-real.test.sh`, `projects/agent-kit/tests/plan-claims.test.sh`, `projects/agent-kit/CHANGELOG.md`, `tools/archive-record-text.mjs`, `tools/tests/gate-map-loop.test.sh`, `tools/tests/archive-record-refusals.sh`, `.claude/rt-kit/gate-map.sh`, `CLAUDE.md` |
| Rules (правится)  | `.claude/skills/`, `.claude/agents/`, `.claude/rt-kit/overrides/patterns/task-flow-archive.md`, `tools/check-specs.mjs`, `docs/constitution/` |
| Plans (правится)  | `docs/plans/cause-not-symptom.md` |

## What counts as done

- Каждое из 16 мест карточки #3938 сказано там, куда его кладёт разбор; пункты 1–3 — по движку после RT-3934
  и RT-3935: предел 150 с, роль без «longest timeout», замена проверки идёт ролям, а окну — по строке признака.
- Статья о правке плана до одобрения стоит в `task-flow-plan` и ушла из `task-flow-start`.
- Отказ `task:archive` на тире в «Цена» и «Отменено» называет «по плану» и «нет».
- Наборы пакета снимают цвет вывода в одном месте, оба точечных обхода убраны; карта гейта ведёт их наборы и
  к правилу `testing`.
- План эпика отмечает влитые задачи и называет в точке B5 все четыре разбора; разложенные копии сходятся с
  пакетом и не длиннее предела.

## Stages

### 1. Ход задачи в пакете

- **Steps:**
    1. Предел запуска плана
       Check: `grep -c 'one foreground call under 150 s' projects/agent-kit/assets/pitfalls/task-flow-plan.md` → >= 1
    2. Роль qa без долгого таймаута
       Check: `grep -q 'longest timeout' projects/agent-kit/assets/agents/qa-engineer.md` → exit 1
    3. Шаг, зелёный только после слияния
       Check: `grep -c 'green only after the merge is no step' projects/agent-kit/assets/pitfalls/task-flow-plan.md` → >= 1
    4. Правка плана до одобрения в его коммит
       Check: `grep -c 'amends the commit that added the plan' projects/agent-kit/assets/pitfalls/task-flow-plan.md` → >= 1
    5. Статья ушла из task-flow-start
       Check: `grep -q 'The plan is committed after its last reading' projects/agent-kit/assets/pitfalls/task-flow-start.md` → exit 1
    6. Пересмотр плана голым вызовом
       Check: `set -o pipefail; grep -l 'same bare call' projects/agent-kit/assets/pitfalls/task-flow-resume.md projects/agent-kit/assets/agents/qa-engineer.md projects/agent-kit/assets/agents/product-strategist.md | wc -l` → = 3
    7. Строка замены проверки кончается ожиданием
       Check: `grep -c 'The line ends at the expectation' projects/agent-kit/assets/pitfalls/task-flow-resume.md` → >= 1
    8. Строка Code называет, что правка тянет
       Check: `grep -c 'drags along' projects/agent-kit/assets/pitfalls/task-flow-start.md` → >= 1
- **Readiness sign:** восемь мест хода задачи сказаны в холодных частях и ролях пакета.
- **Verified by:** `node tools/check-doc-paths.mjs` — без отказов.

### 2. Остальные места пакета

- **Steps:**
    1. Слова снятия только для настоящего снятия
       Check: `set -o pipefail; grep -l 'only for a real lifting' projects/agent-kit/assets/rules/git-workflow-push.github.md projects/agent-kit/assets/rules/git-workflow-push.gitlab.md projects/agent-kit/assets/rules/git-workflow-push.azure.md projects/agent-kit/assets/pitfalls/task-flow-plan.md | wc -l` → = 4
    2. Номер сценария пятью цифрами
       Check: `set -o pipefail; grep -l 'five digits' projects/agent-kit/assets/pitfalls/testing.md projects/agent-kit/assets/checks/check-specs.mjs | wc -l` → = 2
    3. Карта гейта ведёт наборы пакета к testing
       Check: `grep -cE '^ +\*/projects/agent-kit/tests/\*\)' .claude/rt-kit/gate-map.sh` → >= 1
    4. Цвет снят в общем запуске наборов
       Check: `grep -c 'NO_COLOR=1' projects/agent-kit/tests/run.sh` → >= 1
    5. Обход цвета в наборе доски убран
       Check: `grep -q 'FORCE_COLOR' projects/agent-kit/tests/checks-board-real.test.sh` → exit 1
    6. Обход цвета в наборе заявок плана убран
       Check: `grep -q 'console.log(String(claimsOf' projects/agent-kit/tests/plan-claims.test.sh` → exit 1
    7. Следующая задача эпика и соседний эпик
       Check: `grep -c 'moved to another epic' projects/agent-kit/assets/rules/epic-flow.md` → >= 1
    8. Сжатие не режет требование
       Check: `grep -c 'never cut for room' projects/agent-kit/assets/patterns/spec-driven-rule.md` → >= 1
- **Readiness sign:** восемь мест пакета сказаны; наборы получают одно снятие цвета; карта гейта ведёт их и к
  правилу `testing`.
- **Verified by:** `bash projects/agent-kit/tests/run.sh` — «ВСЕ НАБОРЫ ЗЕЛЁНЫЕ»; `bash tools/tests/gate-map-loop.test.sh` — 0 провалов; `node tools/check-file-size.mjs` — «longer than the limit 0».

### 3. Места дерева, план эпика и раскладка

- **Steps:**
    1. Отказ «Цена» называет «по плану»
       Check: `set -o pipefail; grep -l 'по плану' tools/archive-record-text.mjs .claude/skills/archive-record/SKILL.md | wc -l` → = 2
    2. Необязательная команда дерева в проверке пакета
       Check: `set -o pipefail; grep -l 'optional command of the tree' .claude/skills/agent-kit-source/SKILL.md .claude/skills/agent-kit-source/pitfalls.md | wc -l` → = 2
    3. Текст пакета взвешивается разложенным
       Check: `set -o pipefail; grep -l 'weighed as laid out' .claude/skills/agent-kit-source/SKILL.md .claude/skills/agent-kit-source/pitfalls.md | wc -l` → = 2
    4. Разбор папки берёт файл тела PR
       Check: `set -o pipefail; grep -l 'file with the body of the PR' CLAUDE.md .claude/skills/archive-record/SKILL.md .claude/rt-kit/overrides/patterns/task-flow-archive.md | wc -l` → = 3
    5. Строки влитых задач в плане эпика
       Check: `grep -cE '^\| (1|2|3b|3c|4|5) .*\| влито' docs/plans/cause-not-symptom.md` → = 6
    6. Точка B5 называет четыре разбора
       Check: `grep -c 'RT-3915, RT-3926, RT-3934 и RT-3914' docs/plans/cause-not-symptom.md` → >= 1
    7. Журнал пакета
       Check: `set -o pipefail; sed -n '/## \[Unreleased\]/,/^## \[/p' projects/agent-kit/CHANGELOG.md | grep -c 'пятью цифрами'` → >= 1
- **Readiness sign:** пять мест дерева сказаны, отказ разбора папки называет «по плану», план эпика отмечает
  влитые задачи и все четыре разбора, журнал пакета называет правку.
- **Verified by:** `pnpm run agent-kit:check` — «сходится»; `node tools/check-file-size.mjs` — «longer than the limit 0»; `bash tools/tests/archive-record.test.sh` — 0 провалов; `node tools/check-specs.mjs` — без отказов.

## What this work does not do

- Закон о ходе работы не делится: деление — решение о структуре, отдельной задачей по слову владельца
  (карточка #3938).
- Предупреждение движка о снятой метке одобрения до коммита — механизм, отдельной карточкой по слову владельца.
- Признак вызова не учится `env -u X $C`, `/usr/bin/env $C` и `env $C bash -c` — находка RT-3937, отдельная
  карточка по слову владельца.
- Предложение skill-curator после RT-3937 о правиле `agent-kit-source` сюда не входит: оно ждёт слова владельца.
