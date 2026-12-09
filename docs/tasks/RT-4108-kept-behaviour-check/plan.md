# План

**Task:** RT-4108 · **Branch:** RT-4108-kept-behaviour-check
**Путь:** полный · ловушка в источнике пакета правил и план эпика
**Behaviour:** unchanged — текст пакета правил, кода приложений нет: «заведи новый эпик с доработками»
**Причина:** ловушки плана в пакете называют только проверку набора целиком, а проверку неизменного поведения не называют, и такой шаг отказывается `plan-red` уже после того, как план написан — `docs/plans/post-049-fixes.md`, RT-4108

## Точки

- **A:** шаг «прежний отказ остаётся прежним» пишется отдельным шагом, зелёным до работы; `plan-red` отказывает его, и план переписывается, как на RT-4096.
- **Эта задача доводит до:** статья пакета говорит заранее, что такая проверка идёт `&&` к шагу, который меняет код рядом.
- **Признак:** `grep -c 'behaviour stays as it was' projects/agent-kit/assets/pitfalls/task-flow-plan.md` → 1; сегодня 0.

## След задачи

| Что | Где |
| --- | --- |
| Ловушки плана, источник (правится) | `projects/agent-kit/assets/pitfalls/task-flow-plan.md` |
| Ловушки плана, раскладка (правится) | `.claude/skills/task-flow-plan/pitfalls.md` |
| План эпика (правится) | `docs/plans/post-049-fixes.md` |

## Решение

Решения нет: правится текст ловушек пакета, его раскладка и строки состава в плане эпика; кода, наборов и символов нет.

## Этапы

### 1. Ловушка о неизменном поведении

- **Steps:**
    1. Источник пакета несёт статью о проверке неизменного поведения в разделе Pitfalls
       Check: `awk '/^## Pitfalls/{p=1} /^## What it is called/{p=0} p && /^- \*\*A check that behaviour stays as it was /{a++} END{print a+0}' projects/agent-kit/assets/pitfalls/task-flow-plan.md` → `1`
    2. Разложенная копия несёт ту же статью, раскладка чистая
       Check: `pnpm -s run agent-kit:check >/dev/null 2>&1 && awk '/^## Pitfalls/{p=1} /^## What it is called/{p=0} p && /^- \*\*A check that behaviour stays as it was /{a++} END{print a+0}' .claude/skills/task-flow-plan/pitfalls.md` → `1`
    3. План эпика отмечает RT-4107 влитой и знает RT-4113
       Check: `awk '/^\| 2 .*RT-4107.*\| влито/{a++} /^\| 4 .*RT-4113/{b++} END{print (a && b) ? "ok" : "red a=" a+0 " b=" b+0}' docs/plans/post-049-fixes.md` → `ok`

Проверки сегодня красные: `0`, `0` и `red a=0 b=0`. Статья встаёт сразу после статьи о наборе целиком и начинается словами «A check that behaviour stays as it was» на одной строке. Шаг 2 соединяет раскладку `&&` со счётом статьи, иначе он зелёный до работы. Тексты проверяются ещё `node tools/check-file-size.mjs` после `pnpm run agent-kit:sync` и `node tools/check-doc-paths.mjs`.
