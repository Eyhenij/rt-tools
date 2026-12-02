# План

**Task:** RT-3860 · **Branch:** RT-3860-rules-review-3813
**Behaviour:** unchanged — правки правил, сторожей и проверок по разбору RT-3813, слово владельца «все реальные замечания»; приложения и кит не правятся

## Точки

- **A:** в RT-3813 вопрос об одобрении макета кита пришёл только на отправке (отказ `check-kit-approval`); строку `Docs-skip` из файла коммита сторож не прочёл; выход панели за нижний край в низком окне нашло ревью, а не замер; ради проверки следа в шаблон добавлен ненужный комментарий; хук передачи писал в ход задачи под идущим набором перед отправкой, и набор кончался «not judged».
- **Эта задача доводит до:** план задачи с файлами кита сразу подгружает правило одобрений; сторож документов читает `Docs-skip` из файла `-F`; образец замера мерит панель у якоря в трёх местах строки и на двух высотах; файл следа, не понадобившийся коду, снимается той же строкой решений, что снимает расхождение решения; хук передачи под живым набором этой копии пишет запасной файл, а вход в заход берёт более свежую передачу; в ловушках макетов записано поведение копии компонента в Figma.
- **Признак:** сценарии карты правил, сценария задач, хука передачи, входа в заход, сторожа документов и набора перед отправкой зелёные с новыми случаями SC-AK-2093…2100; `node tools/check-specs.mjs` → exit 0; `pnpm run agent-kit:check` → exit 0.
- **Milestone G of the epic:** нет эпика: работа вне эпика по слову владельца «все реальные замечания».
- **Metric:** на следующей задаче кита с изменением вида — 0 прогонов набора «not judged» из-за передачи и 0 отказов `check-kit-approval` на отправке; направление — к нулю; база — гипотеза со слов сессии RT-3813: 2 и 1. Источник — журнал сессии той задачи: `grep -c "push ahead: not judged"` и `grep -c "check-kit-approval: a visible kit edit"`; оба числа исполнитель пишет строкой «Набор перед отправкой» в «Чем подтверждено» PR; поле «Метрика выпуска» — в PR этой задачи.

## Решение

| Part | What is chosen |
| --- | --- |
| Modules | `.claude/rt-kit/gate-map.sh:skill_for` — карта правок к правилам; для `*/docs/tasks/*/plan.md`, чей записываемый текст или файл на диске называет `ui-kit-v2/src/`, печатает ещё `kit-approval`. `projects/agent-kit/assets/task-flow/measure/text.mjs:liftLines` — общий разбор снятий: слово снятия (`LIFT`) и причина в два слова. `projects/agent-kit/assets/task-flow/measure/text.mjs:liftsPath` — строка называет путь целиком или хвостом после `/` (переезжает из `design.mjs:lifts` вместе с `escaped`). `projects/agent-kit/assets/task-flow/measure/design.mjs:liftsOf` — берёт оба из `text.mjs`. `projects/agent-kit/assets/task-flow/measure/footprint.mjs:touched` — выход 8; непротронутый путь строки «(правится)» снимается строкой решений хода (порт `design`) или своего коммита. `projects/agent-kit/assets/task-flow/flow.js:footprint` — порт `design` для `footprint`. `projects/agent-kit/assets/hooks/git-guard-push-ahead.sh:run_mark` — файл номера процесса идущего набора в `git rev-parse --absolute-git-dir`, снимается на выходе. `projects/agent-kit/assets/hooks/handoff-write.sh:push_running` — номер жив и его команда — набор: передача в запасной файл; запись раздела в ход удаляет запасной файл ветки. `projects/agent-kit/assets/hooks/turn-entry-load.sh:fresher_handoff` — запасной файл ветки есть — он новее раздела хода, и читается он; удаляет его только запись раздела в ход. `projects/agent-kit/assets/hooks/facts-docs.sh:message_file` — `Docs-skip` из файла после `-F`/`--file`, путь от каталога команды (`rt_hook_cwd`) |
| Dependencies | `design.mjs` и `footprint.mjs` импортируют только `text.mjs`; разбор секции решений остаётся у порта `design` (`source/design.mjs:decisions`); хук передачи и вход в заход читают файл набора, но не вызывают его; набор хуков не знает |
| Coupling | `projects/agent-kit/assets/task-flow/measure/footprint.mjs` outgoing 1 → 1; `projects/agent-kit/assets/task-flow/measure/design.mjs` outgoing 1 → 1; `projects/agent-kit/assets/task-flow/measure/text.mjs` outgoing 0 → 0; `projects/agent-kit/assets/task-flow/flow.js` outgoing 0 → 0; хуки и карта — no code: связь — файл в каталоге git копии, не импорт; cycles none |
| Patterns | Information Expert — `projects/agent-kit/assets/task-flow/measure/text.mjs:liftLines`: грамматика снятия живёт там, где тексты папки уже читаются, и её берут обе проверки; dropped: своя грамматика в `footprint.mjs` — третья форма той же строки |
| Terms | «отказ от», «waived», «превышение», «overrun» — слова снятия `LIFT`; новых слов глоссария нет |
| Input | строки решений хода и тексты своих коммитов после разбора папки: путь целиком или хвостом + слово снятия + причина в два слова — снимает; без причины — нет; путь не назван — нет; `waived` — снимает. SC-AK-2093, SC-AK-2094, `projects/agent-kit/tests/task-flow-script.test.sh`. Файл номера набора: номер жив и команда — набор — запасной файл; номер мёртв или чужой — ход, и запись раздела в ход удаляет запасной файл ветки. SC-AK-2095, SC-AK-2096, `projects/agent-kit/tests/handoff-write.test.sh`. Запасной файл ветки и раздел в ходе, ход правился после файла — читается файл, и файл остаётся; ветка без папки задачи — файл читается, как раньше. SC-AK-2097, `projects/agent-kit/tests/turn-entry-load.test.sh`. Файл номера снят после выхода 0, 3 и 143. SC-AK-2098, `projects/agent-kit/tests/push-ahead-copy.test.sh`. Файл `-F` (путь от каталога команды, относительный тоже) со строкой `Docs-skip: <причина>` в начале строки — пропуск; без строки или `-F -` — прежний отказ. SC-AK-2099, SC-AK-2100, `projects/agent-kit/tests/docs-guard.test.sh` |
| Bounds | выход 8 для тронутых путей прежний; хук передачи не отказывает сжатию; вход в заход файлы передачи не удаляет — запасной файл живёт до следующей записи раздела в ход, так свежая передача не теряется, если сжатия больше не будет; без набора передача идёт в ход, как раньше; отметки набора и его коды выхода прежние; `Docs-skip` в тексте команды читается как раньше; карта прежняя для всех путей, кроме плана задачи с файлами кита |
| Priority | надёжность над краткостью: строка без причины ничего не снимает, чужой или мёртвый номер процесса не уводит передачу из хода |
| Budget | `.claude/rt-kit/gate-map.sh` plus 6; `projects/agent-kit/assets/task-flow/measure/text.mjs` plus 16; `projects/agent-kit/assets/task-flow/measure/design.mjs` up to 300 lines; `projects/agent-kit/assets/task-flow/measure/footprint.mjs` plus 14; `projects/agent-kit/assets/task-flow/flow.js` plus 1; `projects/agent-kit/assets/hooks/git-guard-push-ahead.sh` plus 10; `projects/agent-kit/assets/hooks/handoff-write.sh` plus 14; `projects/agent-kit/assets/hooks/turn-entry-load.sh` plus 8; `projects/agent-kit/assets/hooks/facts-docs.sh` plus 12; new code files: 0; new dependencies: 0 |

## След задачи

| Что | Где |
| --- | --- |
| Rules (правится) | `.claude/skills/kit-approval/SKILL.md`, `.claude/skills/code-design/implementation.md` |
| Map (правится) | `.claude/rt-kit/gate-map.sh` |
| Flow (правится) | `projects/agent-kit/assets/task-flow/measure/text.mjs`, `projects/agent-kit/assets/task-flow/measure/design.mjs`, `projects/agent-kit/assets/task-flow/measure/footprint.mjs`, `projects/agent-kit/assets/task-flow/flow.js` |
| Hooks (правится) | `projects/agent-kit/assets/hooks/git-guard-push-ahead.sh`, `projects/agent-kit/assets/hooks/handoff-write.sh`, `projects/agent-kit/assets/hooks/turn-entry-load.sh`, `projects/agent-kit/assets/hooks/facts-docs.sh` |
| Package texts (правится) | `projects/agent-kit/assets/patterns/browser-verification-measure.md`, `projects/agent-kit/assets/pitfalls/mockups.needs-mockups.md`, `projects/agent-kit/assets/samples/tasks/_template/plan.md`, `projects/agent-kit/assets/pitfalls/git-workflow-pr-body.github.md`, `projects/agent-kit/assets/pitfalls/task-flow-close.2.md`, `projects/agent-kit/assets/pitfalls/git-workflow-pr.2.gitlab.md`, `projects/agent-kit/assets/pitfalls/git-workflow-pr.2.azure.md`, `projects/agent-kit/assets/pitfalls/git-workflow-pr.azure.md` |
| Tests (правится) | `tools/tests/gate-map-loop.test.sh`, `projects/agent-kit/tests/task-flow-script.test.sh`, `projects/agent-kit/tests/handoff-write.test.sh`, `projects/agent-kit/tests/turn-entry-load.test.sh`, `projects/agent-kit/tests/push-ahead-copy.test.sh`, `projects/agent-kit/tests/docs-guard.test.sh` |
| Specs (правится) | `docs/specs/agent-kit/turn-guards/flow-script/`, `docs/specs/agent-kit/turn-entry/`, `docs/specs/agent-kit/push-ahead-copy/`, `docs/specs/agent-kit/guards/` |
| Laws | `docs/constitution/work-conduct.md` |

## Что считается сделанным

- План задачи с `ui-kit-v2/src/` в тексте подгружает `kit-approval`; план эпика и другие планы — как раньше.
- Строка решений с путём, словом снятия и причиной снимает невыполненную строку следа той же грамматикой, что снимает расхождение решения; без причины — нет.
- Хук передачи при живом наборе этой копии не пишет в ход задачи; вход в заход читает более свежую передачу; номер набора снимается на выходе.
- Сторож документов читает `Docs-skip` из файла `-F`.
- Тексты 2, 4, 8 разбора и фраза о снятии в образце плана пакета стоят; образцы раздела «Оставшийся шаг» называют только то, что работа оставляет снаружи, иначе «Ничего», без строк о слиянии и черновике; раскладка без расхождений.

## Этапы

### 1. Карта и правило одобрений

- **Steps:**
    1. Карта правил печатает `kit-approval` для плана задачи, чей текст называет исходник кита
       Check: `set -o pipefail; bash tools/tests/gate-map-loop.test.sh 2>&1 | tail -1` → `/^gate-map-loop: 13\d ok, 0 failures$/`
    2. Правило `kit-approval` говорит, что карта вызывает его на плане с файлом кита
       Check: `grep -c "on the plan of a task that names a kit source file" .claude/skills/kit-approval/SKILL.md` → `= 1`
    3. Прежний абзац правила о том, что карта его не вызывает, снят
       Check: `awk '/the map gives one rule per edit/ { n++ } END { print n + 0 }' .claude/skills/kit-approval/SKILL.md` → `= 0`
- **Readiness sign:** сценарии карты зелёные с новыми случаями, текст правила стоит.
- **Verified by:** `bash tools/tests/gate-map-loop.test.sh` — «0 failures».

### 2. Сторожа и проверка следа

- **Steps:**
    1. Разбор снятий переезжает в `text.mjs`, проверка следа снимает путь строкой решений, сценарии SC-AK-2093 и SC-AK-2094
       Check: `set -o pipefail; bash projects/agent-kit/tests/task-flow-script.test.sh 2>&1 | tail -1` → `/^сценарий task flow: 37[2-9] ok, 0 провалов$/`
    2. Набор перед отправкой держит файл номера процесса и снимает его на выходе, сценарий SC-AK-2098
       Check: `set -o pipefail; bash projects/agent-kit/tests/push-ahead-copy.test.sh 2>&1 | tail -1` → `/: (5[6-9]|6\d) ok, 0 провалов$/`
    3. Хук передачи под живым набором пишет запасной файл, сценарии SC-AK-2095 и SC-AK-2096
       Check: `set -o pipefail; bash projects/agent-kit/tests/handoff-write.test.sh 2>&1 | tail -1` → `/^хук передачи: 2[5-9] ok, 0 провалов$/`
    4. Вход в заход берёт более свежую передачу, сценарий SC-AK-2097
       Check: `set -o pipefail; bash projects/agent-kit/tests/turn-entry-load.test.sh 2>&1 | tail -1` → `/^хук входа в заход: 2[5-9] ok, 0 провалов$/`
    5. Сторож документов читает `Docs-skip` из файла `-F`, сценарии SC-AK-2099 и SC-AK-2100
       Check: `set -o pipefail; bash projects/agent-kit/tests/docs-guard.test.sh 2>&1 | tail -1` → `/^гард документов: 3\d ok, 0 провалов$/`
- **Readiness sign:** новые случаи зелёные, прежние не сломаны.
- **Verified by:** пять команд выше — «0 провалов».

### 3. Тексты пакета, спеки, раскладка

- **Steps:**
    1. Образец замера в браузере получает раздел о панели у якоря
       Check: `grep -c "A panel placed against its anchor is measured across anchor places and heights" projects/agent-kit/assets/patterns/browser-verification-measure.md` → `= 1`
    2. Ловушки макетов называют размер узла внутри копии компонента
       Check: `grep -c "A size written to a node nested in a kit copy" projects/agent-kit/assets/pitfalls/mockups.needs-mockups.md` → `= 1`
    3. Образец плана пакета и компаньон `code-design` называют снятие строки следа
       Check: `grep -c "a path the code turned out not to need" projects/agent-kit/assets/samples/tasks/_template/plan.md` → `= 1`
    4. Образцы раздела «Оставшийся шаг» в ловушках тела PR и закрытия называют только то, что работа оставляет снаружи, иначе «Ничего»
       Check: `awk '/Можно вливать|Осталось дождаться прогона/ { n++ } END { print n + 0 }' projects/agent-kit/assets/pitfalls/git-workflow-pr-body.github.md projects/agent-kit/assets/pitfalls/task-flow-close.2.md projects/agent-kit/assets/pitfalls/git-workflow-pr.2.gitlab.md projects/agent-kit/assets/pitfalls/git-workflow-pr.2.azure.md projects/agent-kit/assets/pitfalls/git-workflow-pr.azure.md` → `= 0`
    5. Спеки сценария задач, входа в заход, копии набора и сторожей получают правила и сценарии SC-AK-2093…2100
       Check: `node tools/check-specs.mjs` → `exit 0`
    6. Тексты без повторов и в пределах длины
       Check: `node tools/check-dupes.mjs && node tools/check-file-size.mjs` → `exit 0`
    7. Пакет разложен в дерево
       Check: `pnpm run -s agent-kit:check` → `exit 0`
- **Readiness sign:** проверка спек, повторов, длины и раскладка без расхождений.
- **Verified by:** `node tools/check-specs.mjs` и `pnpm run -s agent-kit:check` — exit 0.

## Чего эта работа не делает

- Копия Date Range в библиотеке Figma не правится.
- Веха G эпика RT-3746 не переписывается.
- Предложения в приём не отправляются: приём отвечает 400 на токен этого дерева.
- Ответы ролей ревью сторож не сохраняет: шаблон уже велит сохранять их.
