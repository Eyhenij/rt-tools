# Разбор правил по закрытию RT-3812

Ответ роли `skill-curator` после PR #3830 (клавиатуры в макетах шторок). Пять предложений ждут слова
владельца; ни одно не внесено.

## 1. Путь задачи из одних макетов

- **Файл:** `.claude/skills/task-delivery-loop-run/SKILL.md`, §4, абзац после образца плана.
- **Текст:**

```
«Решения нет» stands only where the change adds no code file, suite or symbol; otherwise the table of the
pattern `code-design-choose`. The words «API и вид не меняются» are dropped for a change outside the packages.
Every backticked name in a «(правится)» row must be a file of the tree: a Figma node, a folder or a word sends
the plan to the full path, so a task of mockups alone is full. `--plan` is asked before the commit of the plan,
and its answer stands: the step engine refuses a plan edited after it. Before the menu of the approval the path is asked, and any answer but `none` sends the plan to both roles first:
```

- **Метрика:** правок плана после его коммита — 0; отказов «the task folder differs from the commit of the plan» на задачах макетов — 0.
- **Альтернатива:** научить `tools/review-path-signs.mjs:editedRows` принимать строку макета Figma как лёгкую.

## 2. Проверка шага в Figma и лицензия библиотеки

- **Файл:** `.claude/skills/mockups/implementation.md`, новый раздел в конце.
- **Текст:**

```markdown
## What else to know

- **A step drawn in Figma has no shell check that reads the frame.** The engine runs a shell command,
  and Figma answers only the session's connection. The step's check reads the measurement line the
  step writes into the progress: `grep -c '^- \*\*Замер N.M:\*\*' docs/tasks/RT-N-<slug>/progress.md`
  → `1`. The line names the node ids measured and the numbers of the one call of `mockups-measure`;
  it proves only that it was written, so the first review round re-measures from those ids.
- **A licensed library refuses the insert until the owner accepts its licence.** The Apple «iOS and
  iPadOS 26» kit answers «Not permitted to upsert from library» to the connection. The licence window
  opens only on the first insert of a component from the Assets panel of the Figma app, never from the
  help page; the owner presses Agree, and the inserted instance is removed from the canvas. The question
  goes to the owner at the grill, with the open earlier kit named as the fallback.
```

- **Метрика:** неудачных импортов до принятия лицензии — 0; строка замера называет id узлов во всех шагах макетов.

## 3. Номер после слияния занят двумя сценариями

- **Файл:** ресурс пакета `pitfalls/spec-driven.2.md`, после статьи «A scenario number is issued once and never reused.».
- **Текст:**

```
- **A collision brought by a merge is renamed by the scenario title, never by the number.** After the
  merge one number names two scenarios, often in one test file: a replacement by the number renames
  the base's scenario too. Each renamed title is edited by the edit tool, and `npm run check:specs`
  then finds every number once.
```

- **Метрика:** тестов, переименованных заодно при перенумерации, — 0.

## 4. Одобрение кадра после правок ревью

- **Файл:** `.claude/skills/kit-approval/SKILL.md`, после статьи «The owner is asked for the approval, and only their answer is written down.», и строка в его `implementation.md`.
- **Текст:**

```
- **A mockup approval answers for the frame as it stands at the push.** A review round that fixes an
  approved frame takes it back to the owner before the push set; the record quotes the last answer.
```

- **Метрика:** находок ревью «одобрение дано до правок» — 0.

## 5. Нестабильный тест в горячей части

- **Файл:** ресурс пакета `rules/testing.md`, строка «Red has an assigned action; a second rerun is not it.».
- **Текст:**

```
- **Red has an assigned action; a second rerun is not it.** A test red in the set and green alone
  is flaky and is filed as a task in the same turn.
```

- **Метрика:** нестабильных падений набора без заведённой задачи — 0. Отдельно: задача на SC-MB-142 (`message-bus-admin-common-container-feature`, тайм-аут 5000 мс под нагрузкой набора, 1 из 4 прогонов) не заведена — ждёт слова владельца.

## Без предложений

- **Правка плана после коммита** — статья `task-flow-plan` уже это запрещает.
- **Повторный пересчёт номеров в RT-3810 и RT-3811** — покрыто статьёй `git-workflow` о пробном слиянии волны веток.
