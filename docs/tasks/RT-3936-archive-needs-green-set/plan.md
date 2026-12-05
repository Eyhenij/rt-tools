# План

**Задача:** RT-3936 · **Ветка:** RT-3936-archive-needs-green-set
**Описание фичи:** не нужно — `task:archive` инструмент этого дерева без экрана и без спеки домена; что он делает и чем отказывает, говорит правило `archive-record`, и оно правится в этой задаче
**Behaviour:** changes
**Причина:** разбор папки задачи не спрашивает итог набора перед отправкой: порядок «набор зелёный, потом разбор» держит только текст шаблона, и код 3 был прочтён как пройденный набор — карточка #3936

## Точки

- **A:** `npm run task:archive` разбирает папку задачи при любом итоге набора перед отправкой: на RT-3915 набор
  кончился кодом 3, папку разобрали, красная проверка пришла после, и разбор откатывали дважды.
- **Эта задача доводит до:** `task:archive` отказывает, пока лог набора перед отправкой не кончается строкой
  «the set is green» прогона без `--no-pr`, на текущей базе, для дерева вершины или дерева, от которого вершина
  и рабочая копия отличаются только папкой задачи. Любой другой лог и его отсутствие — отказ, и отказ называет
  команду набора. Правило записи архива и образец хода задачи говорят: код 3 — не вердикт. Правило записи
  архива грузится на вызов `task:archive`.
- **Признак:** `bash tools/tests/archive-record.test.sh` — новые случаи итога набора, 0 провалов.
- **Веха G эпика:** выпуск пакета с законом и механизмами эпика RT-3913; эта задача — точка B4 плана эпика,
  инструмент дерева, в выпуск пакета не входит.
- **Мера:** откаты коммита разбора папки на задачу из-за красной проверки набора перед отправкой
  (`git log --grep='^Revert "docs: папка'`, причина — по ходу работы задачи) — вниз, цель ноль; база 2 (RT-3915,
  04.12).

## Решение

| Part | What is chosen |
| --- | --- |
| Modules | `tools/push-verdict.mjs:pushVerdictFault` — по тексту лога набора решает, есть ли зелёный итог для того, что уйдёт коммитом разбора: разбирает первую и последнюю строки `push ahead:`, строку `--no-pr`, сверяет базу и дерево прогона с копией через переданный читатель git; один разбор формата лога, показывает одну функцию; `tools/archive-record.mjs:archive` — читает файл лога, даёт суду читатель git (дерево вершины, пути, которыми вершина отличается от дерева, пути незакоммиченных правок, хэш ссылки) и отказывает его словами до первой записи |
| Dependencies | `push-verdict.mjs` никого не импортирует: лог, папка и читатель git приходят аргументом; `archive-record.mjs` импортирует `push-verdict.mjs`; набор архива кладёт лог зелёного прогона в заготовку через переменную `RT_PUSH_AHEAD_LOG` |
| Coupling | `tools/push-verdict.mjs` исходящие 0 → 0; `tools/archive-record.mjs` исходящие 1 → 2; `tools/tests/archive-record.test.sh` исходящие 4 → 4; `tools/tests/archive-record-refusals.sh` исходящие 0 → 0; `tools/tests/gate-map-loop.test.sh` исходящие 2 → 2 |
| Patterns | Pure Fabrication — `tools/push-verdict.mjs:pushVerdictFault`: суд итога набора не принадлежит ни тексту записи, ни разбору папки; отброшено: ветка внутри `archive`, которая читала бы файл сама. Dependency Inversion — `tools/archive-record.mjs:archive`: лог и читатель git приходят в суд аргументом; отброшено: вызовы git и чтение диска в суде |
| Terms | итог набора — последняя строка `push ahead:` лога набора перед отправкой; дерево и база прогона — из его первой строки `push ahead: base <ссылка> pinned at <хэш>, tree <хэш>`; слова в правиле `archive-record` |
| Input | лог набора: последняя строка `push ahead:` ровно «the set is green, the push passes from the marks», дерево вершины, база на месте — проход; вершина и рабочая копия отличаются от дерева прогона только путями папки задачи — проход; всё прочее — отказ: «not ready for a PR» (код 3), «red —», «not judged —», «stopped by», лог без итога (прогон идёт), лог без строки дерева, строка «the PR is not asked about» при зелёном итоге, отличие дерева путём вне папки, незакоммиченная правка вне папки, база ушла вперёд, лога нет. Новые: случаи в `tools/tests/archive-record-refusals.sh`; no number: наборы инструментов дерева номеров сценариев не несут |
| Bounds | прежние отказы и текст записи архива не меняются; хук набора пакета не правится; путь лога — тот, что пишет шаблон `task-delivery-loop-run`, `${TMPDIR:-/tmp}/push-ahead-<имя копии>.log`; переменная `RT_PUSH_AHEAD_LOG` — только для набора проверок записи архива, правило записи архива её как вход не называет; метки проверок набора не спрашиваются — их ключ повторил бы выбор проверок и базы набора; отказ ничего не пишет |
| Priority | надёжность над простотой: порядок уже нарушен при тексте правила, поэтому его держит команда |
| Budget | `tools/push-verdict.mjs` до 60; `tools/archive-record.mjs` до 185; `tools/tests/archive-record.test.sh` до 465; `tools/tests/archive-record-refusals.sh` до 180; `tools/tests/gate-map-loop.test.sh` до 212; `.claude/rt-kit/gate-map.sh` до 468; `.claude/skills/archive-record/SKILL.md` до 136; `.claude/skills/task-delivery-loop-run/SKILL.md` до 330, правка внутри строк; new code files: 1 — a test suite is not counted; new dependencies: 0 |

## Task footprint

| What              | Where |
| ----------------- | ----- |
| Rules (правится)  | `.claude/skills/archive-record/SKILL.md`, `.claude/skills/task-delivery-loop-run/SKILL.md` |
| Code (правится)   | `tools/push-verdict.mjs`, `tools/archive-record.mjs`, `tools/tests/archive-record.test.sh`, `tools/tests/archive-record-refusals.sh`, `tools/tests/gate-map-loop.test.sh`, `.claude/rt-kit/gate-map.sh` |
| Code              | `.claude/hooks/git-guard-push-ahead.sh` |
| Plans             | `docs/plans/cause-not-symptom.md` |

## What counts as done

- `task:archive` отказывает без зелёного итога набора (без `--no-pr`, на текущей базе) для того, что уйдёт
  коммитом разбора, и называет команду набора.
- Правило записи архива и образец хода задачи говорят: код 3 — не вердикт.
- Правило записи архива грузится на вызов `task:archive`.

## Stages

### 1. Отказ

- **Steps:**
    1. Суд итога набора
       Check: `node --input-type=module -e "const m = await import('./tools/push-verdict.mjs'); console.log(m.pushVerdictFault({ log: 'push ahead: base origin/b pinned at 111aaaa, tree abc1234, pid 1\n\npush ahead: the set is green, the push passes from the marks\n', folder: 'docs/tasks/RT-1-x', git: { tree: () => 'abc1234def', changed: () => [], dirty: () => [], sha: () => '111aaaa999' } }))"` → `null`
    2. Запись архива ждёт зелёного итога
       Check: `set -o pipefail; VERBOSE=1 bash tools/tests/archive-record.test.sh 2>&1 | grep -c 'ok .*push set'` → >= 20
    3. Правило записи архива грузится на task:archive
       Check: `set -o pipefail; VERBOSE=1 bash tools/tests/gate-map-loop.test.sh 2>&1 | grep -c 'ok .*task:archive'` → >= 1
- **Readiness sign:** без зелёного итога набора для вершины запись архива отказана, с ним проходит.
- **Verified by:** `bash tools/tests/archive-record.test.sh` и `bash tools/tests/gate-map-loop.test.sh` — 0 провалов.

### 2. Тексты

- **Steps:**
    1. Правило записи архива о коде 3
       Check: `grep -c 'code 3 is no verdict' .claude/skills/archive-record/SKILL.md` → = 1
    2. Образец хода задачи о коде 3
       Check: `grep -c 'code 3 is no verdict' .claude/skills/task-delivery-loop-run/SKILL.md` → = 1
- **Readiness sign:** оба текста говорят, что код 3 — не вердикт, и называют отказ команды.
- **Verified by:** `node tools/check-file-size.mjs` и `node tools/check-doc-paths.mjs` — без отказов.

## What this work does not do

- Хук набора перед отправкой пакета не правится: итог читается из его лога.
- Разбор, начатый до прогона набора в другой копии, не судится: лог лежит по имени копии.
