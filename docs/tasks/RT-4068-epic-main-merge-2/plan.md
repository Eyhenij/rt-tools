# План

**Task:** RT-4068 · **Branch:** RT-4068-epic-main-merge-2
**Путь:** полный · 4 строки списка исключений и 6 снятых записей архива · API и вид не меняются; полный по команде пути: правится список исключений проверки
**Behaviour:** unchanged — слияние главной в эпик и строка исключения проверки адресов, кода приложений нет: «подтяни мейн и поправь конфликты»
**Причина:** ветка эпика отстала от главной на 149 коммитов, а главная несёт адрес файла из чужой ветки — слова владельца «подтяни мейн и поправь конфликты»

## Точки

- **A:** ветка эпика RT-2863 стоит на `0e04ed840` и не несёт главную `9be006a21`; после слияния проверка адресов отказывает на `docs/plans/check-evasion-blocked.md`.
- **Эта задача доводит до:** ветка эпика несёт главную `9be006a21`, проверка адресов и набор перед отправкой зелёные, PR эпика в главную идёт от свежей главной.
- **Признак:** `git merge-base --is-ancestor 9be006a21 origin/RT-2863-ui-kit-v2-foundations` → exit 0 после слияния PR задачи; `node tools/check-doc-paths.mjs` → «no divergences».
- **Milestone G of the epic:** все задачи эпика в главной ветке, кит выпущен.
- **Metric:** нет: ветка эпика отстала от главной.

## След задачи

| Что | Где |
| --- | --- |
| Исключения проверки адресов (правится) | `tools/doc-paths-allowlist.json` |
| Архив (правится) | `docs/archive/RT-2880-field-state-of-toggles.md` |
| Архив (правится) | `docs/archive/RT-3811-login-page-texts.md` |
| Архив (правится) | `docs/archive/RT-3812-sheet-keyboards.md` |
| Архив (правится) | `docs/archive/RT-3822-flow-suite-live-run-timing.md` |
| Архив (правится) | `docs/archive/RT-3825-auth-reset-lifetimes.md` |
| Архив (правится) | `docs/archive/RT-3834-auth-stand-rules.md` |

## Решение

Решения нет: задача вливает главную и добавляет одну запись в список исключений, нового кода, файла или символа нет.

## Что считается сделанным

- Ветка задачи несёт главную `9be006a21` и вершину эпика `0e04ed840`.
- `node tools/check-doc-paths.mjs` не находит расхождений.
- Запись исключения называет условие своего снятия: слияние эпика RT-3980 в главную.
- Истёкшие записи архива сняты своим коммитом. Это шаг слияния базы по правилу `task-delivery-loop-run`, а не слова владельца; PR называет его отдельной строкой.
- Набор перед отправкой зелёный: без него сторож пуша ветку не пускает.
- PR задачи идёт в ветку эпика `RT-2863-ui-kit-v2-foundations`, не в главную; слияние коммитом слияния, без rebase и squash.
- Перед PR эпика в главную главная спрашивается заново: `git log --oneline HEAD..origin/main` пусто, иначе слияние повторяется.

## Этапы

### 1. Слияние главной

- **Steps:**
    1. Главная влита в ветку задачи
       Check: `git merge-base --is-ancestor 9be006a21 HEAD` → exit 0
    2. Адрес плана RT-3980 внесён в исключения проверки адресов
       Check: `grep -c "the entry leaves when RT-3980 is merged into main" tools/doc-paths-allowlist.json` → >= 1
    3. Истёкшие записи архива сняты
       Check: `set -o pipefail; git ls-files docs/archive/RT-2880-field-state-of-toggles.md docs/archive/RT-3811-login-page-texts.md docs/archive/RT-3812-sheet-keyboards.md docs/archive/RT-3822-flow-suite-live-run-timing.md docs/archive/RT-3825-auth-reset-lifetimes.md docs/archive/RT-3834-auth-stand-rules.md | wc -l` → = 0
- **Readiness sign:** главная в истории ветки, проверка адресов без расхождений.
- **Verified by:** `node tools/check-doc-paths.mjs` — «no divergences».

## Чего эта работа не делает

- Не правит находки RT-4016 в главной: адрес плана RT-3980 оживёт со слиянием того эпика.
- Не меняет код кита и приложений.
