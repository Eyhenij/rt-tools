# План

**Task:** RT-4022 · **Branch:** RT-4022-role-model-test
**Behaviour:** unchanged — правится пакет правил, надстройки ролей и план эпика, приложения и пакеты
продукта не трогаются
**Cause:** роли ревью product-strategist и goal-critic идут на дорогой модели главной сессии, потому
что дерево не умеет задать модель роли, не копируя текст роли из пакета — #4022

## Точки

- **A:** в шапках ролей `.claude/agents/*.md` нет поля `model`, все роли идут на модели главной
  сессии — Opus 5.5, $4 / $20 за миллион токенов. Непустое вступление надстройки замещает
  вступление пакета целиком, поэтому поле модели ставится только копией текста роли. Проба
  08.12: goal-critic, запущенный с описанием «model probe», хост записал в журнал с моделью
  `claude-opus-5-5` и пометкой «модель не названа».
- **Эта задача доводит до:** product-strategist и goal-critic идут на Sonnet 5.5 — вдвое дешевле;
  qa-engineer остаётся на модели хоста. Поле модели задаётся надстройкой из одной шапки, текст роли
  доезжает из пакета как раньше. В плане эпика записаны числа «до» по метрике и всем ограничителям,
  команды сверки после 10 задач, срок вердикта и правило возврата.
- **Признак:** проба каждой из трёх ролей после раскладки —
  `node docs/tasks/RT-4022-role-model-test/probe-model.mjs` печатает
  `goal-critic claude-sonnet-5-5`, `product-strategist claude-sonnet-5-5`, `qa-engineer claude-opus-5-5`:
  модель запуска из журнала хоста, а не строка файла.
- **Веха G эпика:** «каждая статья расходов от 10% денег разобрана и решена по данным» — роли ревью
  берут 21% денег; эта задача решает статью по данным RT-4020 тестом дешёвой модели на двух ролях.
- **Метрика:** отношение цены подтверждённой находки роли к цене находки qa-engineer по
  `node tools/role-yield.mjs` — qa-engineer остаётся на модели хоста и служит контрольной группой,
  чтобы смена модели не смешалась с рамкой ответа ролей RT-4021. База после рамки, окно
  `--since 2026-12-08T02:43Z --until 2026-12-08T13:00Z`: goal-critic $0.88, product-strategist
  $0.56, qa-engineer $1.31 — отношения 0.67 и 0.43; до рамки 1.34 и 1.46. Ограничители — слово
  владельца, рост любого возвращает роль на модель хоста: переделки задач — медиана строк первого
  круга по `node tools/task-rework.mjs --last=10`, база 53.5; сообщения владельца после слияния —
  шаг «После PR» по `pnpm run session:time -- --copies --cost`, база 18 на 19 веток полного хода;
  находки, пропущенные одной ролью и пойманные другой, — доля «только её» у qa-engineer по
  `role-yield`, база 67% после рамки и 70% до неё; чтение плана, как велит план эпика, — коммиты
  плана на задачу по `git log`, база 3.8 на 22 плана.

## Решение

| Часть | Что выбрано |
| --- | --- |
| Модули | `projects/agent-kit/src/lib/sections.ts:mergeDocuments` — вступление надстройки, которое состоит из одной шапки `---`, сливается с шапкой пакета по полям, текст вступления пакета остаётся; вступление с текстом замещает вступление пакета, как раньше; `projects/agent-kit/src/lib/sections.ts:mergedPreamble` — само слияние вступлений; `projects/agent-kit/src/lib/sync.ts:mergedBody` — отказ слияния называет идентификатор ресурса |
| Зависимости | `sections.ts` новых импортов не берёт; `sections.spec.ts` импортирует `mergeDocuments`, как раньше; `sync.ts` импортирует из `sections.ts` то же, что раньше |
| Зацепление | `projects/agent-kit/src/lib/sections.ts` исходящие 0 → 0; `projects/agent-kit/src/lib/sections.spec.ts` исходящие 1 → 1; `projects/agent-kit/src/lib/sync.ts` исходящие 16 → 16; циклов нет; импортов мимо входа нет |
| Паттерны | Information Expert — `projects/agent-kit/src/lib/sections.ts:mergedPreamble`: шапку знает разбор документа, и слияние полей живёт рядом со слиянием разделов; отвергнуто: копия вступления роли в надстройке — молча расходится с пакетом |
| Термины | шапка — блок `---` в начале файла с полями `ключ: значение`; поле модели — `model` шапки роли, его читает хост при запуске роли; модель хоста — модель главной сессии, на ней идёт роль без поля; проба — запуск роли с описанием «model probe» и вопросом в одно слово, модель запуска хост пишет в `meta.json` журнала роли |
| Данные | надстройка `.claude/rt-kit/overrides/agents/<роль>.md` из одной шапки `---\nmodel: claude-sonnet-5-5\n---`: поле дописывается перед закрывающей `---` шапки пакета; поле, которое у пакета есть, — `description` — замещается на месте; строка без `ключ:` относится к полю над ней; вступление с текстом после шапки замещает вступление пакета целиком; надстройки нет — текст пакета; шапка без полей — вступление пакета не трогается; шапка надстройки над ресурсом без шапки — закон, хук, проверка — отказ раскладки с идентификатором ресурса и именами полей, файл не пишется. new: случаи `projects/agent-kit/src/lib/sections.spec.ts`; номера нет: `docs/specs/agent-kit/layout/scenarios.md` стоит на пределе 499 из 500 строк, а случаи слияния спек пакета не нумерует |
| Границы | раскладка остальных ресурсов не меняется — у надстроек дерева нет вступления, все начинаются с `## `; путь ревью и состав ролей не меняются; qa-engineer без поля модели; выпуск пакета не запускается; снимок надстроек `projects/agent-kit/src/lib/snapshot.ts:overridesOf` считает только разделы `## ` и надстройку-шапку не покажет — так было и для вступлений, правка вне задачи |
| Приоритет | надёжность над простотой: текст роли доезжает из пакета, правка касается одной шапки, ресурс без шапки отказывает громко, а не теряет поле; цена — одна функция пакета вместо двух файлов-копий |
| Бюджет | `projects/agent-kit/src/lib/sections.ts` плюс 60; `projects/agent-kit/src/lib/sections.spec.ts` плюс 70; `projects/agent-kit/src/lib/sync.ts` плюс 8; новых файлов кода: 0; новых зависимостей: 0 |

## След задачи

| Что | Где |
| --- | --- |
| Code (правится) | `projects/agent-kit/src/lib/sections.ts` |
| Code (правится) | `projects/agent-kit/src/lib/sections.spec.ts` |
| Code (правится) | `projects/agent-kit/src/lib/sync.ts` |
| Code (новый) | `.claude/rt-kit/overrides/agents/product-strategist.md` |
| Code (новый) | `.claude/rt-kit/overrides/agents/goal-critic.md` |
| Code (правится) | `.claude/agents/product-strategist.md` |
| Code (правится) | `.claude/agents/goal-critic.md` |
| Docs (правится) | `projects/agent-kit/README.md` |
| Docs (правится) | `docs/specs/agent-kit/layout/spec.md` |
| Docs (правится) | `.claude/rt-kit/overrides/README.md` |
| Docs (правится) | `docs/plans/session-cost.md` |

## Что считается сделанным

- `sections.spec.ts` зелёный не меньше чем на 17 случаях: шапка надстройки дописывает поле, замещает
  одноимённое поле, многострочное поле, вступление с текстом замещает целиком, шапка без полей ничего
  не трогает, шапка над ресурсом без шапки — отказ.
- После `pnpm run agent-kit:sync` у product-strategist и goal-critic в шапке `model: claude-sonnet-5-5`,
  у qa-engineer поля нет; текст обеих ролей совпадает с пакетом; `pnpm run agent-kit:check` — код 0.
- Проба трёх ролей: две на `claude-sonnet-5-5`, qa-engineer на `claude-opus-5-5`.
- Новое слияние описано в таблице надстроек пакета, дерева и в термине спека раскладки.
- План эпика: блок «Данные RT-4022» перед абзацем RT-4024 — база метрики с контрольной группой,
  базы трёх ограничителей и чтения плана, вторая мера goal-critic, команды сверки, срок вердикта и
  правило возврата на модель хоста.

## Этапы

### 1. Поле шапки из надстройки

- **Steps:**
    1. Слияние шапки надстройки с шапкой пакета и отказ без шапки пакета
       Check: `set -o pipefail; pnpm exec jest -c projects/agent-kit/jest.config.ts projects/agent-kit/src/lib/sections.spec.ts 2>&1 | grep -cE '^Tests: +(1[7-9]|[2-9][0-9]) passed, (1[7-9]|[2-9][0-9]) total'` → = 1
    2. Таблицы надстроек и термин спека
       Check: `a=$(grep -c 'шапк' projects/agent-kit/README.md); b=$(grep -c 'header' .claude/rt-kit/overrides/README.md); c=$(grep -c '^- \*\*Override\*\*.*header' docs/specs/agent-kit/layout/spec.md); echo $(( a >= 1 && b >= 1 && c == 1 ))` → = 1
- **Readiness sign:** надстройка из одной шапки ставит поле, не копируя текст ресурса.
- **Verified by:** `node tools/check-coupling.mjs --module=projects/agent-kit/src/lib/sections.ts` — исходящие 0.

### 2. Модель двух ролей

- **Steps:**
    1. Надстройки ролей и раскладка
       Check: `h() { awk 'NR==1&&/^---$/{f=1;next} f&&/^---$/{exit} f' "$1"; }; a=$( { h .claude/agents/product-strategist.md; h .claude/agents/goal-critic.md; } | grep -cx 'model: claude-sonnet-5-5'); b=$(h .claude/agents/qa-engineer.md | grep -c '^model:'); c=$(cat .claude/agents/product-strategist.md .claude/agents/goal-critic.md | grep -cE 'You judge work in this repository|Compares the result with the owner'); pnpm run -s agent-kit:check > /dev/null 2>&1; d=$?; echo $(( a == 2 && b == 0 && c >= 2 && d == 0 ))` → = 1
    2. Проба модели запуска трёх ролей
       Check: `set -o pipefail; node docs/tasks/RT-4022-role-model-test/probe-model.mjs | grep -cxE '(goal-critic|product-strategist) claude-sonnet-5-5|qa-engineer claude-opus-5-5'` → = 3
- **Readiness sign:** две роли идут на Sonnet 5.5, qa-engineer — на модели хоста, по журналу хоста.
- **Verified by:** `pnpm run agent-kit:check` — код 0.

Проба идёт из встроенного агента general-purpose: он запускает роль с описанием «model probe» и
вопросом в одно слово, роль ничего не читает. Страж одного экземпляра роли такой вызов пропускает по
своему тексту — вызов изнутри субагента; ревью роли идут к прежним экземплярам. Если хост держит
описания ролей с начала сессии и проба покажет `claude-opus-5-5`, шаг не отмечается: проба
повторяется в новой сессии после раскладки.

### 3. Опыт в плане эпика

- **Steps:**
    1. Базы, сверка, срок и возврат в плане эпика
       Check: `s=$(awk '/^Данные RT-4022/{on=1} on && /^RT-4024 /{on=0} on' docs/plans/session-cost.md); n=0; for p in '^Данные RT-4022' 'role-yield.mjs' 'task-rework.mjs' 'session:time' 'qa-engineer' '02:43Z' 'только её' 'коммит.* плана' 'модель хоста' '2026-12-2[0-9]'; do printf '%s\n' "$s" | grep -q -- "$p" && n=$((n+1)); done; echo $n` → = 10
- **Readiness sign:** план эпика называет базы метрики и ограничителей, команды сверки, срок вердикта и
  правило возврата.
- **Verified by:** `node tools/check-doc-paths.mjs` — код 0.

## Чего работа не делает

- Не меняет модель qa-engineer и не снимает роли с пути — слово владельца.
- Не меняет `review-path` и состав кругов.
- Не выпускает пакет: правка лежит в источнике и раскладке дерева до выпуска.
- Не выносит вердикт теста: он — на 10 задачах после слияния эпика, срок назван в плане эпика.
- Не пишет команду счёта пропусков между ролями: мера — доля «только её» у qa-engineer.
