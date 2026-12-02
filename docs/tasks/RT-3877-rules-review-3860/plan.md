# План

**Task:** RT-3877 · **Branch:** RT-3877-rules-review-3860
**Behaviour:** unchanged — четыре правки текстов правил по разбору RT-3860, слово владельца «все реальныеё»; приложения и кит не правятся

## Точки

- **A:** в RT-3860 сторожа снимались на формах, которые сценарии не пробовали — пять находок за два круга ревью; тексты против изменённого правила о разделе «Оставшийся шаг» находило ревью, а не поиск исполнителя по старой фразе; разбор `-F` регулярным выражением падал в обоих кругах ревью, а форму `git -c … commit`, которую велит правило цикла, сторож не судил; база метрики в плане стояла по памяти (2), измерение дало 1.
- **Эта задача доводит до:** правило правки пакета (`agent-kit-source`) велит проверять снятие сторожа на запрещающих формах, сохраняя случай слова владельца; искать изменяемое правило по смыслу во всех ресурсах; разбирать флаг командной строки с учётом кавычек и проверять сторож на формах вызова, которые велят тексты пакета; образец метрики (`task-flow-cycle`) называет базу по памяти промахом.
- **Признак:** четыре текста стоят в своих файлах; `pnpm run -s agent-kit:check` → exit 0; `node tools/check-specs.mjs`, `node tools/check-file-size.mjs`, `node tools/check-dupes.mjs` → exit 0.
- **Milestone G of the epic:** нет эпика: работа вне эпика по слову владельца «все реальныеё».
- **Metric:** находки ревью любого круга и перечитывания вида «сторож снимается на форме, которую сценарии не пробовали» на задачах пакета, которые правят сторож; направление — вниз; база RT-3860: 5 — каталог следа со слешем, `-F` внутри `-m` (строки 88–89), `git -c … commit` не судился, `-F` внутри `-am`/`-m"…"`/после кавычки, последнее имя каталога словом (строки 111–112) записи `docs/archive/RT-3860-rules-review-3813.md` на `bdbf67f50`. Шум неизвестен — база с одной задачи; его задаёт разброс двух следующих таких задач, и вывод — не раньше них; одна задача — наблюдение. Тексты, найденные ревью против изменённого правила (база 6: строки 92 и 110), и база метрики с командой в следующем плане — наблюдения без своего числа: два числа были бы двумя задачами.

## Решение

No decision: правятся только тексты правил и образца, ни один символ кода не добавляется и не меняется.

## След задачи

| Что | Где |
| --- | --- |
| Rules (правится) | `.claude/skills/agent-kit-source/` |
| Package texts (правится) | `projects/agent-kit/assets/patterns/task-flow-cycle.md`, `projects/agent-kit/assets/pitfalls/task-flow-cycle.md` |
| Laid out (правится) | `.claude/skills/task-flow-cycle/` |
| Assignments (правится) | `.claude/rt-kit/assignments.md` |
| Laws | `docs/constitution/work-conduct.md`, `docs/constitution/project-documentation.md` |

## Что считается сделанным

- В холодной части `agent-kit-source` пункт о слове владельца расширен до снятия на запрещающих формах, и случай слова владельца («Позже», «Пока ничего») остался его примером; добавлены пункты о поиске правила по смыслу и о разборе флага с учётом кавычек вместе с проверкой на формах, которые велят тексты пакета; жирные строки всех трёх стоят в правиле.
- В образце `task-flow-cycle` и его холодной части стоит промах «база по памяти».
- Пакет разложен, проверки спек, длины и повторов зелёные.

## Этапы

### 1. Тексты правил и раскладка

- **Steps:**
    1. Пункт о снятии сторожа на запрещающих формах заменяет пункт о слове владельца в холодной части `agent-kit-source`, случай слова владельца остаётся примером
       Check: `awk '/must not release it/ { n++ } /released by the owner.s word/ { n += 10 } /Пока ничего/ { n += 100 } END { print n + 0 }' .claude/skills/agent-kit-source/pitfalls.md` → = 101
    2. Пункт о поиске изменяемого правила по смыслу стоит в холодной части `agent-kit-source`
       Check: `grep -c "by meaning" .claude/skills/agent-kit-source/pitfalls.md` → = 1
    3. Пункт о разборе флага с учётом кавычек и о проверке на формах, которые велят тексты пакета, стоит в холодной части `agent-kit-source`
       Check: `awk '/scans it with quotes/ { n++ } /prescribe/ { n += 10 } END { print n + 0 }' .claude/skills/agent-kit-source/pitfalls.md` → = 11
    4. Жирные строки трёх пунктов стоят в правиле `agent-kit-source`, прежней строки о слове владельца нет
       Check: `awk '/must not release it/ { n++ } /by meaning/ { n++ } /scans it with quotes/ { n++ } /owner.s word/ { n += 10 } END { print n + 0 }' .claude/skills/agent-kit-source/SKILL.md` → = 3
    5. Промах «база по памяти» стоит в образце `task-flow-cycle` и его холодной части
       Check: `awk '/A baseline recalled/ { n++ } END { print n + 0 }' projects/agent-kit/assets/patterns/task-flow-cycle.md projects/agent-kit/assets/pitfalls/task-flow-cycle.md` → = 2
    6. Пакет разложен в дерево
       Check: `pnpm run -s agent-kit:check && awk '/A baseline recalled/ { n++ } END { print n + 0 }' .claude/skills/task-flow-cycle/SKILL.md .claude/skills/task-flow-cycle/pitfalls.md` → = 2
    7. Тексты в пределах длины, без повторов, спеки сходятся
       Check: `node tools/check-specs.mjs && node tools/check-file-size.mjs && node tools/check-dupes.mjs && awk '/scans it with quotes/ { n++ } END { print n + 0 }' .claude/skills/agent-kit-source/SKILL.md` → = 1
- **Readiness sign:** четыре текста стоят, раскладка и проверки текстов зелёные.
- **Verified by:** `pnpm run -s agent-kit:check` и `node tools/check-file-size.mjs` — exit 0.

## Чего эта работа не делает

- Сторож, отказывающий в правке файлов дерева через оболочку, не пишется: роль предложила его задачей очереди, а вопрос владельцу был о четырёх правках текста. Вопрос о нём владельцу задаётся в ответе о сдаче этой задачи.
- Сверка `flow-sync --check` в дереве не чинится: то же.
- Предложения в приём не отправляются: приём отвечает 400 на токен этого дерева.
