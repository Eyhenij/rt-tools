# План

**Task:** RT-4022 · **Branch:** RT-4022-role-model-test
**Behaviour:** unchanged — правится пакет правил, надстройки ролей и план эпика, приложения и пакеты
продукта не трогаются
**Cause:** роли ревью product-strategist и goal-critic идут на дорогой модели главной сессии, потому
что дерево не умеет задать модель роли, не копируя текст роли из пакета — #4022

## Точки

- **A:** в шапках ролей `.claude/agents/*.md` нет поля `model`, все роли идут на модели главной
  сессии — Opus 5.5, $4 / $20 за миллион токенов. Непустое вступление надстройки замещает
  вступление пакета целиком, поэтому поле модели ставится только копией текста роли.
- **Эта задача доводит до:** product-strategist и goal-critic идут на Sonnet 5.5 — вдвое дешевле;
  qa-engineer остаётся на модели хоста. Поле модели задаётся надстройкой из одной шапки, текст роли
  доезжает из пакета как раньше. В плане эпика записаны числа «до», команды сверки после 10 задач и
  правило возврата.
- **Признак:** `pnpm exec jest -c projects/agent-kit/jest.config.ts projects/agent-kit/src/lib/sections.spec.ts`
  — не меньше 15 passed; после `pnpm run agent-kit:sync` в шапке `.claude/agents/product-strategist.md`
  и `.claude/agents/goal-critic.md` стоит `model: sonnet`, у `qa-engineer.md` поля нет, текст ролей
  совпадает с пакетом, `pnpm run agent-kit:check` — код 0.
- **Веха G эпика:** «каждая статья расходов от 10% денег разобрана и решена по данным» — роли ревью
  берут 21% денег; эта задача решает статью по данным RT-4020 тестом дешёвой модели на двух ролях.
- **Метрика:** цена подтверждённой находки по `node tools/role-yield.mjs` у product-strategist и
  goal-critic на Sonnet 5.5 против Opus 5.5 — база $1.53 и $1.24 на Opus (86 и 80 находок).
  Ограничители — слово владельца: переделки задач по `node tools/task-rework.mjs`, сообщения
  владельца после слияния, находки, которые пропустила одна роль и поймала другая; рост любого
  возвращает роль на модель хоста.

## Решение

| Часть | Что выбрано |
| --- | --- |
| Модули | `projects/agent-kit/src/lib/sections.ts:mergeDocuments` — вступление надстройки, которое состоит из одной шапки `---`, сливается с шапкой пакета по полям: поле надстройки замещает одноимённое поле пакета или дописывается в конец шапки; текст вступления пакета остаётся. Вступление с текстом замещает вступление пакета, как раньше; `projects/agent-kit/src/lib/sections.ts:mergedPreamble` — само слияние вступлений |
| Зависимости | `sections.ts` новых импортов не берёт; `projects/agent-kit/src/lib/sections.spec.ts` импортирует `mergeDocuments`, как раньше |
| Зацепление | `projects/agent-kit/src/lib/sections.ts` исходящие 0 → 0; `projects/agent-kit/src/lib/sections.spec.ts` исходящие 1 → 1; циклов нет; импортов мимо входа нет |
| Паттерны | Information Expert — `projects/agent-kit/src/lib/sections.ts:mergedPreamble`: шапку знает разбор документа, и слияние полей живёт рядом со слиянием разделов; отвергнуто: копия вступления роли в надстройке — молча расходится с пакетом |
| Термины | шапка — блок `---` в начале файла с полями `ключ: значение`; поле модели — `model` шапки роли, его читает хост при запуске роли; модель хоста — модель главной сессии, на ней идёт роль без поля |
| Данные | надстройка `.claude/rt-kit/overrides/agents/<роль>.md` из одной шапки `---\nmodel: sonnet\n---`: поле дописывается в шапку пакета; шапка с полем, которое у пакета есть, — `description` — замещает его; вступление с текстом после шапки замещает вступление пакета целиком; надстройки нет — текст пакета; шапка без полей — вступление пакета не трогается. new: случаи `projects/agent-kit/src/lib/sections.spec.ts`; номера нет: спек пакета правил не нумерует случаи слияния |
| Границы | раскладка остальных ресурсов не меняется — надстройки дерева со вступлением текста ведут себя как раньше; путь ревью и состав ролей не меняются; qa-engineer без поля модели; выпуск пакета не запускается |
| Приоритет | надёжность над простотой: текст роли доезжает из пакета, правка касается одной шапки; цена — одна функция пакета вместо двух файлов-копий |
| Бюджет | `projects/agent-kit/src/lib/sections.ts` плюс 30; `projects/agent-kit/src/lib/sections.spec.ts` плюс 30; новых файлов кода: 0; новых зависимостей: 0 |

## След задачи

| Что | Где |
| --- | --- |
| Code (правится) | `projects/agent-kit/src/lib/sections.ts` |
| Code (правится) | `projects/agent-kit/src/lib/sections.spec.ts` |
| Code (новый) | `.claude/rt-kit/overrides/agents/product-strategist.md` |
| Code (новый) | `.claude/rt-kit/overrides/agents/goal-critic.md` |
| Code (правится) | `.claude/agents/product-strategist.md` |
| Code (правится) | `.claude/agents/goal-critic.md` |
| Docs (правится) | `docs/plans/session-cost.md` |

## Что считается сделанным

- `sections.spec.ts` зелёный не меньше чем на 15 случаях: шапка надстройки дописывает поле, замещает
  одноимённое поле, вступление с текстом замещает целиком, шапка без полей ничего не трогает.
- После `pnpm run agent-kit:sync` у product-strategist и goal-critic в шапке `model: sonnet`, у
  qa-engineer поля нет; текст обеих ролей совпадает с пакетом; `pnpm run agent-kit:check` — код 0.
- План эпика: блок «Данные RT-4022» перед абзацем RT-4024 — числа «до» по `role-yield.mjs` и
  `task-rework.mjs`, команды сверки после 10 задач, правило возврата на модель хоста и срок вердикта.

## Этапы

### 1. Поле шапки из надстройки

- **Steps:**
    1. Слияние шапки надстройки с шапкой пакета с набором
       Check: `set -o pipefail; pnpm exec jest -c projects/agent-kit/jest.config.ts projects/agent-kit/src/lib/sections.spec.ts 2>&1 | grep -cE '^Tests: +(1[5-9]|[2-9][0-9]) passed, (1[5-9]|[2-9][0-9]) total'` → = 1
- **Readiness sign:** надстройка из одной шапки ставит поле, не копируя текст ресурса.
- **Verified by:** `node tools/check-coupling.mjs --module=projects/agent-kit/src/lib/sections.ts` — исходящие 0.

### 2. Модель двух ролей

- **Steps:**
    1. Надстройки ролей и раскладка
       Check: `a=$(grep -lx 'model: sonnet' .claude/agents/product-strategist.md .claude/agents/goal-critic.md | wc -l); b=$(grep -c '^model:' .claude/agents/qa-engineer.md); c=$(grep -c 'You judge work in this repository' .claude/agents/product-strategist.md); pnpm run -s agent-kit:check > /dev/null 2>&1; d=$?; echo $(( a == 2 && b == 0 && c == 1 && d == 0 ))` → = 1
- **Readiness sign:** две роли идут на Sonnet 5.5, qa-engineer — на модели хоста.
- **Verified by:** `pnpm run agent-kit:check` — код 0.

### 3. Опыт в плане эпика

- **Steps:**
    1. Числа «до», сверка и возврат в плане эпика
       Check: `s=$(awk '/^Данные RT-4022/{on=1} on && /^RT-4024 /{on=0} on' docs/plans/session-cost.md); a=$(printf '%s\n' "$s" | grep -c '^Данные RT-4022'); b=$(printf '%s\n' "$s" | grep -c 'role-yield.mjs'); c=$(printf '%s\n' "$s" | grep -c 'task-rework.mjs'); d=$(printf '%s\n' "$s" | grep -c 'модель хоста'); echo $(( a == 1 && b >= 1 && c >= 1 && d >= 1 ))` → = 1
- **Readiness sign:** план эпика называет базу, команды сверки, срок вердикта и правило возврата.
- **Verified by:** `node tools/check-doc-paths.mjs` — код 0.

## Чего работа не делает

- Не меняет модель qa-engineer и не снимает роли с пути — слово владельца.
- Не меняет `review-path` и состав кругов.
- Не выпускает пакет: правка лежит в источнике и раскладке дерева до выпуска.
- Не выносит вердикт теста: он — на 10 задачах после слияния эпика.
