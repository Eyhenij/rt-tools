# Ход

## Где стоим

- **State:** `этапы-кончились`
- **Stage:** 3 of 3 — Тексты пакета, спеки и раскладка
- **Done:** этапы 1–3: карта правил (134 из 134), сторожа и проверка следа (task flow 375, копия набора 59, передача 27, вход 26, документы 34 — без провалов), тексты пакета, спеки (check-specs 0), раскладка (agent-kit:check 0)
- **Next step:** живая проверка и первый круг ревью
- **PR:** not open yet

## Steps

- [x] 1.1 Карта правил печатает `kit-approval` для плана задачи, чей текст называет исходник кита
- [x] 1.2 Правило `kit-approval` говорит, что карта вызывает его на плане с файлом кита
- [x] 1.3 Прежний абзац правила о том, что карта его не вызывает, снят
- [x] 2.1 Разбор снятий переезжает в `text.mjs`, проверка следа снимает путь строкой решений, сценарии SC-AK-2093 и SC-AK-2094
- [x] 2.2 Набор перед отправкой держит файл номера процесса и снимает его на выходе, сценарий SC-AK-2098
- [x] 2.3 Хук передачи под живым набором пишет запасной файл, сценарии SC-AK-2095 и SC-AK-2096
- [x] 2.4 Вход в заход берёт более свежую передачу, сценарий SC-AK-2097
- [x] 2.5 Сторож документов читает `Docs-skip` из файла `-F`, сценарии SC-AK-2099 и SC-AK-2100
- [x] 3.1 Образец замера в браузере получает раздел о панели у якоря
- [x] 3.2 Ловушки макетов называют размер узла внутри копии компонента
- [x] 3.3 Образец плана пакета и компаньон `code-design` называют снятие строки следа
- [x] 3.4 Образцы раздела «Оставшийся шаг» в ловушках тела PR и закрытия называют только то, что работа оставляет снаружи, иначе «Ничего»
- [x] 3.5 Спеки сценария задач, входа в заход, копии набора и сторожей получают правила и сценарии SC-AK-2093…2100
- [x] 3.6 Тексты без повторов и в пределах длины
- [x] 3.7 Пакет разложен в дерево

## Decisions along the way

- **План прочитан ролями трижды до одобрения** — первое чтение дало девять и пять замечаний (читатель передачи после сжатия, общая грамматика снятия, номер чужого процесса, метрика, сторож `Docs-skip` вместо оговорки, образец плана пакета, узкая ветка карты, п. 7 в образцах пакета), второе — свежесть запасного файла, общее сопоставление пути, источник метрики, ещё три образца «Можно вливать», третье — удаление файла при чтении снято: оно теряло свежую передачу. Affected stage of the plan: 1, 2, 3.

- **Ожидания проверок плана записаны в обратных кавычках** — движок читает такую запись формой «строка» и сравнивает вывод с текстом `/…/` или `= 1` целиком, так что ни один шаг не совпал бы (шаг 1.1: вывод `gate-map-loop: 134 ok, 0 failures`, «не совпало»). Команды прежние, ожидания — те же, без кавычек. Affected stage of the plan: 1, 2, 3.
- `.claude/rt-kit/gate-map.sh` превышение: plus 9 против plus 6 — ветка читает и записываемый текст, и файл плана на диске, с комментарием о том, зачем второе. Affected stage of the plan: 1.
- `projects/agent-kit/assets/task-flow/measure/text.mjs` превышение: plus 19 против plus 16 — к перенесённой грамматике снятия добавлен комментарий о том, что её читают и проверка решения, и проверка следа. Affected stage of the plan: 2.
- `projects/agent-kit/assets/hooks/handoff-write.sh` превышение: plus 15 против plus 14 — комментарий у ветки хода называет, почему запасной файл удаляется при записи раздела. Affected stage of the plan: 2.
- `design.mjs:lifts` отказ от: функция переехала в `text.mjs:liftsPath`, как план и говорит словом «переезжает»; `design.mjs` берёт её импортом под тем же именем. Affected stage of the plan: 2.
- **Спека сценария задач** — правило о снятии строки следа и сценарии SC-AK-2093, SC-AK-2094 легли в подраздел `decision/`, а не в сам `flow-script/`: его сценарии перешли бы предел в 500 строк, а правило о пути следа с маской уже стоит там. Affected stage of the plan: 3.
- **Проверка шага 1.1 заменена:** `set -o pipefail; bash tools/tests/gate-map-loop.test.sh 2>&1 | tail -1` → /^gate-map-loop: 13\d ok, 0 failures$/
- **Проверка шага 1.2 заменена:** `grep -c "on the plan of a task that names a kit source file" .claude/skills/kit-approval/SKILL.md` → = 1
- **Проверка шага 1.3 заменена:** `awk '/the map gives one rule per edit/ { n++ } END { print n + 0 }' .claude/skills/kit-approval/SKILL.md` → = 0
- **Проверка шага 2.1 заменена:** `set -o pipefail; bash projects/agent-kit/tests/task-flow-script.test.sh 2>&1 | tail -1` → /^сценарий task flow: 37[2-9] ok, 0 провалов$/
- **Проверка шага 2.2 заменена:** `set -o pipefail; bash projects/agent-kit/tests/push-ahead-copy.test.sh 2>&1 | tail -1` → /: (5[6-9]|6\d) ok, 0 провалов$/
- **Проверка шага 2.3 заменена:** `set -o pipefail; bash projects/agent-kit/tests/handoff-write.test.sh 2>&1 | tail -1` → /^хук передачи: 2[5-9] ok, 0 провалов$/
- **Проверка шага 2.4 заменена:** `set -o pipefail; bash projects/agent-kit/tests/turn-entry-load.test.sh 2>&1 | tail -1` → /^хук входа в заход: 2[5-9] ok, 0 провалов$/
- **Проверка шага 2.5 заменена:** `set -o pipefail; bash projects/agent-kit/tests/docs-guard.test.sh 2>&1 | tail -1` → /^гард документов: 3\d ok, 0 провалов$/
- **Проверка шага 3.1 заменена:** `grep -c "A panel placed against its anchor is measured across anchor places and heights" projects/agent-kit/assets/patterns/browser-verification-measure.md` → = 1
- **Проверка шага 3.2 заменена:** `grep -c "A size written to a node nested in a kit copy" projects/agent-kit/assets/pitfalls/mockups.needs-mockups.md` → = 1
- **Проверка шага 3.3 заменена:** `grep -c "a path the code turned out not to need" projects/agent-kit/assets/samples/tasks/_template/plan.md` → = 1
- **Проверка шага 3.4 заменена:** `awk '/Можно вливать|Осталось дождаться прогона/ { n++ } END { print n + 0 }' projects/agent-kit/assets/pitfalls/git-workflow-pr-body.github.md projects/agent-kit/assets/pitfalls/task-flow-close.2.md projects/agent-kit/assets/pitfalls/git-workflow-pr.2.gitlab.md projects/agent-kit/assets/pitfalls/git-workflow-pr.2.azure.md projects/agent-kit/assets/pitfalls/git-workflow-pr.azure.md` → = 0
- **Проверка шага 3.5 заменена:** `node tools/check-specs.mjs` → exit 0
- **Проверка шага 3.6 заменена:** `node tools/check-dupes.mjs && node tools/check-file-size.mjs` → exit 0
- **Проверка шага 3.7 заменена:** `pnpm run -s agent-kit:check` → exit 0

## Sessions

### 2026-12-02

- Задача RT-3860 заведена вне эпика словом владельца «все реальные замечания», ветка от main, разбор и план записаны, план одобрен.
- Этапы 1 и 2 закрыты: карта правил, проверка следа, номер процесса набора, передача под набором, вход с более свежей передачей, `Docs-skip` из файла тела.
